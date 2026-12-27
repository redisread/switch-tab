globalThis.SwitchTabUI = class {
  constructor({ mount, tabs, onChoose, onCancel, hint, popup = false }) {
    this.host = document.createElement('div');
    this.host.style.cssText = popup ? 'display:block' :
      'all:initial;position:fixed;inset:0;z-index:2147483647;display:block;';
    this.root = this.host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = `
      :host { color-scheme:light dark; }
      * { box-sizing:border-box; }
      .backdrop { position:fixed;inset:0;background:rgba(20,24,32,.08);display:grid;place-items:center;padding:24px; }
      .panel { width:max-content;max-width:min(1140px,100%);padding:10px;border:1px solid #ffffffb3;border-radius:24px;background:rgba(239,240,243,.97);color:#252933;box-shadow:0 18px 56px #11182726,0 2px 8px #11182712;font:13px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
      .popup { width:100%;max-width:100%;border:0;border-radius:0;box-shadow:none; }
      .popup .list { width:max-content;max-width:100%;margin:auto; }
      .list { outline:none;display:flex;gap:6px;padding:2px;overflow-x:auto;overscroll-behavior:contain;scrollbar-width:thin;max-width:100%;contain:layout paint; }
      .row { flex:0 0 194px;width:194px;min-width:0;padding:5px;border:1px solid transparent;border-radius:13px;text-align:left;color:inherit;cursor:pointer;background:transparent; }
      .row[aria-selected=true] { border-color:#92adbe;background:#dfe9ef;box-shadow:0 1px 3px #1825360d; }
      .caption { display:flex;align-items:center;gap:8px;padding:9px 5px 5px; }
      .icon { flex-shrink:0;width:20px;height:20px;display:grid;place-items:center;border-radius:5px;color:#655785;font-size:14px;font-weight:600; }
      .icon img { width:18px;height:18px;object-fit:contain; }
      .text { min-width:0;flex:1; }
      .title { white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;font-weight:550; }
      .preview { height:112px;width:100%;overflow:hidden;position:relative;border-radius:7px;background:linear-gradient(145deg,#e6e9ee,#dde2e9); }
      .thumbnail { display:block;width:100%;height:100%;object-fit:cover;object-position:top;outline:1px solid #0000001a;outline-offset:-1px; }
      .placeholder { height:100%;padding:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#556174;font-size:11px;text-align:center; }
      .placeholder .icon { width:32px;height:32px;font-size:22px; }
      .placeholder .icon img { width:28px;height:28px; }
      .placeholder .site { display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:inherit;font-size:12px;font-weight:600; }
      footer { position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%); }
      footer.error { position:static;width:auto;height:auto;clip-path:none;padding:10px;color:#625a71;font-size:12px; }
      .empty { padding:32px;text-align:center;color:#625a71; }
      @media(hover:hover) { .row:hover { background:#fff; } }
      @media(prefers-color-scheme:dark) {
        .panel { background:rgba(36,38,43,.97);color:#f1edf8;border-color:#ffffff1f; }
        .row { background:transparent; }
        .row[aria-selected=true] { background:#35434f;border-color:#7b97ad; }
        .preview { background:linear-gradient(145deg,#353b44,#2d333c); }
        .placeholder,footer,.empty { color:#b7c0ce; }
        .icon { color:#bdc7d7; }
        .thumbnail { outline-color:#ffffff1a; }
        @media(hover:hover) { .row:hover { background:#343b40; } }
      }
      @media(forced-colors:active) { .row[aria-selected=true] { border-color:Highlight; } }
      @media(max-width:500px) { .backdrop { padding:12px; } .panel { padding:12px; } .row { flex-basis:174px;width:174px; } }
    `;
    this.root.append(style);
    const backdrop = document.createElement('div');
    if (!popup) backdrop.className = 'backdrop';
    const panel = document.createElement('section');
    panel.className = `panel${popup ? ' popup' : ''}`;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', '最近使用的标签');
    this.list = document.createElement('div');
    this.list.className = 'list'; this.list.tabIndex = 0;
    this.selectedIndex = -1;
    this.list.setAttribute('role', 'listbox');
    this.list.setAttribute('aria-orientation', 'horizontal');
    this.list.setAttribute('aria-label', '选择要切换的标签');
    this.rows = tabs.map((tab, index) => {
      const row = document.createElement('div');
      row.className = 'row'; row.id = `switch-tab-option-${index}`;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', 'false');
      const { site, faviconUrl, unavailable } = SwitchTab.previewIdentity(tab.url);
      const iconFallback = faviconUrl ? site.slice(0, 1).toUpperCase() : '↗';
      const createIcon = () => {
        const icon = document.createElement('span'); icon.className = 'icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = iconFallback;
        if (faviconUrl) {
          const image = document.createElement('img'); image.alt = '';
          // Chrome's local favicon service, never a remote favicon provider.
          image.src = `${chrome.runtime.getURL('_favicon/')}?pageUrl=${encodeURIComponent(faviconUrl)}&size=32`;
          image.onerror = () => { icon.textContent = iconFallback; };
          icon.replaceChildren(image);
        }
        return icon;
      };
      const text = document.createElement('div'); text.className = 'text';
      const name = document.createElement('div'); name.className = 'title'; name.textContent = tab.title;
      text.append(name);
      const caption = document.createElement('div'); caption.className = 'caption';
      caption.append(createIcon(), text);
      const preview = document.createElement('div'); preview.className = 'preview';
      const placeholder = () => {
        const empty = document.createElement('div'); empty.className = 'placeholder';
        empty.append(createIcon());
        if (site) {
          const identity = document.createElement('strong'); identity.className = 'site';
          identity.textContent = site;
          empty.append(identity);
        }
        const label = document.createElement('span');
        label.textContent = unavailable ? '此页面不自动生成预览' : '暂无预览';
        empty.append(label); preview.replaceChildren(empty);
        row.setAttribute('aria-label', [tab.title, site, label.textContent].filter(Boolean).join('，'));
      };
      if (tab.thumbnail?.startsWith('data:image/jpeg;base64,')) {
        const image = document.createElement('img'); image.className = 'thumbnail';
        image.alt = ''; image.src = tab.thumbnail; image.onerror = placeholder;
        preview.append(image);
      } else placeholder();
      preview.setAttribute('aria-hidden', 'true');
      row.title = site ? `${tab.title} — ${site}` : tab.title;
      row.append(preview, caption); row.addEventListener('click', () => onChoose(index));
      this.list.append(row); return row;
    });
    if (!tabs.length) {
      const empty = document.createElement('div'); empty.className = 'empty';
      empty.textContent = '当前窗口没有其他标签'; this.list.append(empty);
    }
    this.footer = document.createElement('footer'); this.footer.textContent = hint;
    this.footer.setAttribute('role', 'status');
    panel.append(this.list, this.footer); backdrop.append(panel); this.root.append(backdrop);
    backdrop.addEventListener('click', event => { if (event.target === backdrop) onCancel(); });
    mount.append(this.host);
    this.previousFocus = document.activeElement;
    this.list.focus({ preventScroll: true });
  }
  select(index) {
    if (index === this.selectedIndex) return;
    const previous = this.selectedIndex;
    this.selectedIndex = index;
    if (this.rows[previous]) this.rows[previous].setAttribute('aria-selected', 'false');
    if (this.rows[index]) {
      this.rows[index].setAttribute('aria-selected', 'true');
      this.list.setAttribute('aria-activedescendant', this.rows[index].id);
      this.rows[index].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    } else {
      this.list.removeAttribute('aria-activedescendant');
    }
  }
  error(message) { this.footer.classList.add('error'); this.footer.textContent = message; }
  close(restore = true) {
    this.host.remove();
    if (restore && this.previousFocus?.isConnected) this.previousFocus.focus({ preventScroll: true });
  }
};
