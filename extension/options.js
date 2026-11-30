const commandIds = ['switch-next', 'switch-previous'];
const statusMessage = document.querySelector('#status');

async function refreshShortcuts() {
  try {
    const commands = await chrome.commands.getAll();
    for (const id of commandIds) {
      const shortcut = commands.find(command => command.name === id)?.shortcut;
      document.getElementById(id).textContent = shortcut || '未设置';
    }
  } catch {
    for (const id of commandIds) document.getElementById(id).textContent = '无法读取';
  }
}

document.querySelector('#edit-shortcuts').addEventListener('click', async () => {
  statusMessage.textContent = '';
  try {
    await chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
  } catch {
    statusMessage.textContent = '请在地址栏打开 chrome://extensions/shortcuts。';
  }
});
window.addEventListener('focus', refreshShortcuts);
const currentTab = chrome.tabs.getCurrent();
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  if ((await currentTab)?.id === tabId) void refreshShortcuts();
});
void refreshShortcuts();
