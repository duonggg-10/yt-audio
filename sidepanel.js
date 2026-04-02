document.getElementById('add-btn').addEventListener('click', () => {
    const link = document.getElementById('yt-link').value;
    const videoId = extractVideoID(link);
    
    if (videoId) {
        addToList(videoId, link);
        playVideo(videoId);
        document.getElementById('yt-link').value = '';
    } else {
        alert("Link YouTube không hợp lệ!");
    }
});

// Hàm bóc tách ID Video từ mọi định dạng link Youtube
function extractVideoID(url) {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
    const match = url.match(regExp);
    return match ? match[1] : null;
}

// Hàm phát nhạc vào iframe
function playVideo(id) {
    const iframe = document.getElementById('yt-iframe');
    // Truyền autoplay=1 để tự chạy
    iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1`;
}

// Hàm thêm vào danh sách Playlist UI
function addToList(id, url) {
    const ul = document.getElementById('playlist');
    const li = document.createElement('li');
    li.textContent = "🎵 Track ID: " + id;
    li.onclick = () => playVideo(id); // Bấm vào để nghe lại
    ul.appendChild(li);
}