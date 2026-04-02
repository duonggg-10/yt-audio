// Mở Side Panel khi click icon extension (nếu muốn dùng playlist)
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});