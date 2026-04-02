/**
 * content.js — Neon Audio Mode v1.2
 * Chiến lược: Đè lên video player bằng một div tuyệt đối chứa:
 *   - Thumbnail tĩnh của video (mờ làm nền)
 *   - Ảnh album xoay + animated bars
 *   - Badge "AUDIO ONLY"
 * Sidebar đề xuất, comments, header KHÔNG bị đụng đến.
 */

const STYLE_ID = "neon-audio-style";
const FAKE_ID  = "neon-fake-player";

// ─── CSS ─────────────────────────────────────────────────────────────────────
const neonCSS = `
  /* Ẩn video gốc nhưng giữ audio */
  ytd-player video {
    visibility: hidden !important;
    position: absolute !important;
  }

  /* Fake player phủ lên đúng vùng player */
  #${FAKE_ID} {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #0b0c10;
    overflow: hidden;
    border-radius: 4px;
  }

  /* Thumbnail blurred làm nền */
  #${FAKE_ID} .n-bg {
    position: absolute;
    inset: -10px;
    width: calc(100% + 20px);
    height: calc(100% + 20px);
    object-fit: cover;
    filter: blur(18px) brightness(0.18) saturate(1.4);
    pointer-events: none;
  }

  /* Nội dung trung tâm */
  #${FAKE_ID} .n-center {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0 24px;
    max-width: 520px;
    width: 100%;
  }

  /* Disc xoay */
  #${FAKE_ID} .n-disc {
    position: relative;
    width: 110px;
    height: 110px;
    margin-bottom: 20px;
  }
  #${FAKE_ID} .n-disc img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #66fcf1;
    box-shadow: 0 0 24px rgba(102,252,241,0.5), 0 0 60px rgba(102,252,241,0.15);
    animation: neonSpin 10s linear infinite;
  }
  /* Lỗ đĩa */
  #${FAKE_ID} .n-disc::after {
    content: '';
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    width: 16px; height: 16px;
    background: #0b0c10;
    border-radius: 50%;
    border: 2px solid #45a29e;
    z-index: 3;
  }

  @keyframes neonSpin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }

  /* Bars */
  #${FAKE_ID} .n-bars {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 4px;
    height: 36px;
    margin-bottom: 16px;
  }
  #${FAKE_ID} .n-bars b {
    display: inline-block;
    width: 4px;
    border-radius: 2px 2px 0 0;
    animation: neonBar var(--d,0.7s) ease-in-out infinite alternate;
    transform-origin: bottom;
  }
  #${FAKE_ID} .n-bars b:nth-child(3n)   { background:#66fcf1; box-shadow:0 0 6px #66fcf1; }
  #${FAKE_ID} .n-bars b:nth-child(3n+1) { background:#ff00ff; box-shadow:0 0 6px #ff00ff; }
  #${FAKE_ID} .n-bars b:nth-child(3n+2) { background:#c3a6ff; box-shadow:0 0 6px #c3a6ff; }

  @keyframes neonBar {
    from { transform: scaleY(0.15); }
    to   { transform: scaleY(1); }
  }

  /* Title */
  #${FAKE_ID} .n-title {
    font-family: 'Segoe UI', sans-serif;
    font-size: clamp(12px, 1.6vw, 17px);
    font-weight: 600;
    color: #fff;
    text-align: center;
    line-height: 1.4;
    margin: 0 0 10px;
    text-shadow: 0 0 12px rgba(255,255,255,0.3);
  }

  #${FAKE_ID} .n-badge {
    font-family: 'Segoe UI', monospace;
    font-size: 11px;
    letter-spacing: 2px;
    color: #ff00ff;
    border: 1px solid #ff00ff;
    padding: 3px 14px;
    border-radius: 20px;
    box-shadow: 0 0 10px rgba(255,0,255,0.3);
  }

  /* Viền neon cho khung player — không ảnh hưởng sidebar */
  #ytd-player, ytd-player {
    border: 2px solid #66fcf1 !important;
    box-shadow: 0 0 28px rgba(102,252,241,0.2) !important;
    border-radius: 8px !important;
    overflow: hidden !important;
  }
`;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function esc(s) {
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

function getVideoId() {
  return new URLSearchParams(location.search).get("v");
}

function getTitle() {
  return (
    document.querySelector("h1.ytd-watch-metadata yt-formatted-string")
    ?? document.querySelector("h1.title yt-formatted-string")
  )?.textContent?.trim() ?? "";
}

function thumb(id, quality = "maxresdefault") {
  return `https://i.ytimg.com/vi/${id}/${quality}.jpg`;
}

function makeBars(n = 14) {
  const wrap = document.createElement("div");
  wrap.className = "n-bars";
  for (let i = 0; i < n; i++) {
    const b = document.createElement("b");
    const h = (10 + Math.random() * 26).toFixed(1);
    const d = (0.4 + Math.random() * 0.7).toFixed(2);
    const delay = (Math.random() * 0.4).toFixed(2);
    b.style.cssText = `height:${h}px; --d:${d}s; animation-delay:${delay}s`;
    wrap.appendChild(b);
  }
  return wrap;
}

// ─── Build / Update fake player ───────────────────────────────────────────────
function buildFakePlayer() {
  const videoId = getVideoId();
  if (!videoId) return;

  // Tìm container — cần position relative
  const container = document.querySelector("#ytd-player ytd-player")
                 ?? document.querySelector("ytd-player");
  if (!container) return;
  if (getComputedStyle(container).position === "static") {
    container.style.position = "relative";
  }

  let fake = document.getElementById(FAKE_ID);
  if (!fake) {
    fake = document.createElement("div");
    fake.id = FAKE_ID;
    container.appendChild(fake);
  }

  const title   = getTitle();
  const thumbHD = thumb(videoId, "maxresdefault");
  const thumbMQ = thumb(videoId, "hqdefault");

  // Reset nội dung
  fake.innerHTML = "";

  // Nền blurred
  const bg = document.createElement("img");
  bg.className = "n-bg";
  bg.src = thumbHD;
  bg.onerror = () => { bg.src = thumbMQ; };
  bg.alt = "";
  fake.appendChild(bg);

  // Center
  const center = document.createElement("div");
  center.className = "n-center";

  // Disc
  const disc = document.createElement("div");
  disc.className = "n-disc";
  const discImg = document.createElement("img");
  discImg.src = thumbHD;
  discImg.onerror = () => { discImg.src = thumbMQ; };
  discImg.alt = "";
  disc.appendChild(discImg);
  center.appendChild(disc);

  // Bars
  center.appendChild(makeBars(14));

  // Title
  const titleEl = document.createElement("p");
  titleEl.className = "n-title";
  titleEl.textContent = title || "Đang tải...";
  center.appendChild(titleEl);

  // Badge
  const badge = document.createElement("span");
  badge.className = "n-badge";
  badge.textContent = "🎵 AUDIO ONLY";
  center.appendChild(badge);

  fake.appendChild(center);
}

// ─── Cập nhật title khi chuyển bài ───────────────────────────────────────────
function updateFakeTitle() {
  const el = document.querySelector(`#${FAKE_ID} .n-title`);
  if (el) el.textContent = getTitle() || "Đang tải...";
}

// ─── Bật / Tắt mode ──────────────────────────────────────────────────────────
let videoObserver = null;
let titleObserver = null;
let lastId = null;

function applyNeonMode(isON) {
  // CSS
  let styleEl = document.getElementById(STYLE_ID);
  if (isON) {
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = STYLE_ID;
      styleEl.textContent = neonCSS;
      document.documentElement.appendChild(styleEl);
    }
  } else {
    styleEl?.remove();
  }

  if (isON) {
    buildFakePlayer();

    // Theo dõi chuyển bài (URL thay đổi)
    if (!titleObserver) {
      titleObserver = new MutationObserver(() => {
        const id = getVideoId();
        if (id && id !== lastId) {
          lastId = id;
          setTimeout(buildFakePlayer, 700); // Chờ DOM cập nhật title
        } else {
          updateFakeTitle();
        }
      });
      titleObserver.observe(document.documentElement, { subtree: true, childList: true });
    }

    // Bắt video element inject muộn → ẩn ngay
    if (!videoObserver) {
      videoObserver = new MutationObserver(mutations => {
        for (const m of mutations) {
          for (const node of m.addedNodes) {
            if (node.nodeName === "VIDEO") node.style.visibility = "hidden";
            node.querySelectorAll?.("video").forEach(v => v.style.visibility = "hidden");
          }
        }
      });
      videoObserver.observe(document.documentElement, { subtree: true, childList: true });
    }
  } else {
    // Tắt
    document.getElementById(FAKE_ID)?.remove();
    document.querySelectorAll("ytd-player video").forEach(v => v.style.visibility = "");
    titleObserver?.disconnect(); titleObserver = null;
    videoObserver?.disconnect(); videoObserver = null;
    lastId = null;
  }
}

// ─── Khởi động ───────────────────────────────────────────────────────────────
function waitForPlayer(cb, tries = 25) {
  if (document.querySelector("ytd-player")) { cb(); return; }
  if (tries > 0) setTimeout(() => waitForPlayer(cb, tries - 1), 400);
}

chrome.storage.local.get(["neonMode"], result => {
  if (result.neonMode) waitForPlayer(() => applyNeonMode(true));
});

chrome.runtime.onMessage.addListener(request => {
  if (request.action === "toggleMode") {
    request.state
      ? waitForPlayer(() => applyNeonMode(true))
      : applyNeonMode(false);
  }
});