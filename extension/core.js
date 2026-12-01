/* Shared by the isolated content world, popup, worker, and Node tests. */
globalThis.SwitchTab = {
  candidates(tabs, source) {
    return tabs.filter(tab => tab.id !== source.id && tab.windowId === source.windowId && !tab.incognito)
      .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0) || a.index - b.index)
      .slice(0, 5)
      .map(({ id, title, url }) => ({ id, title: title || '未命名标签', url: url || '' }));
  },
  wrap(index, size) { return size ? ((index % size) + size) % size : -1; },
  previewIdentity(url) {
    let page;
    try { page = new URL(url); }
    catch { return { site: '', faviconUrl: '', unavailable: false }; }
    switch (page.protocol) {
      case 'chrome:': return { site: '浏览器页面', faviconUrl: '', unavailable: true };
      case 'chrome-extension:': return { site: '扩展页面', faviconUrl: '', unavailable: true };
      case 'file:': return { site: '本地文件', faviconUrl: '', unavailable: true };
      case 'blob:': {
        const origin = page.origin === 'null' ? null : new URL(page.origin);
        return { site: origin?.hostname ?? '', faviconUrl: origin?.href ?? '', unavailable: false };
      }
      case 'https:':
      case 'http:': {
        const isWebStore = page.protocol === 'https:' && (
          page.hostname === 'chromewebstore.google.com' ||
          (page.hostname === 'chrome.google.com' &&
            (page.pathname === '/webstore' || page.pathname.startsWith('/webstore/')))
        );
        return { site: page.hostname, faviconUrl: url, unavailable: isWebStore };
      }
      default: return { site: '', faviconUrl: '', unavailable: false };
    }
  },
  usesOption(shortcut) { return shortcut.includes('⌥') || /(^|\+)(Alt|Option)(\+|$)/i.test(shortcut); },
  releaseKey(shortcut) {
    if (shortcut.includes('⌘') || /(^|\+)(Command|Meta)(\+|$)/i.test(shortcut)) return 'Meta';
    if (this.usesOption(shortcut)) return 'Alt';
    if (shortcut.includes('⌃') || /(^|\+)(Ctrl|Control|MacCtrl)(\+|$)/i.test(shortcut)) return 'Control';
    return null;
  },
  releaseLabel(key) { return { Meta: '⌘', Alt: '⌥', Control: 'Control' }[key]; },
  // Only consume observed releases; a timeout is never evidence of a release.
  released({ down, up, consumed }, invokedAt) {
    return up > consumed && up >= down && down > 0 && up >= invokedAt - 1000;
  }
};
