const toggle = document.getElementById('toggleMode');
const statusText = document.getElementById('statusText');

// Lấy trạng thái từ storage
chrome.storage.local.get(['neonMode'], (result) => {
  const isON = result.neonMode || false;
  toggle.checked = isON;
  updateUI(isON);
});

toggle.addEventListener('change', () => {
  const isON = toggle.checked;
  updateUI(isON);
  chrome.storage.local.set({ neonMode: isON });

  // Gửi lệnh đến tất cả tab YouTube đang mở
  chrome.tabs.query({ url: "*://*.youtube.com/*" }, (tabs) => {
    tabs.forEach(tab => {
      chrome.tabs.sendMessage(tab.id, { action: "toggleMode", state: isON })
        .catch(() => {}); // Bỏ qua lỗi nếu tab chưa load xong content script
    });
  });
});

function updateUI(isON) {
  statusText.innerText = isON ? "Đang BẬT ✓" : "Đang TẮT";
  statusText.className = isON ? "status on" : "status";
}