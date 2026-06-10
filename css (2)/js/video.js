// ==================== 视频播放控制 ====================

// 存储所有视频元素
const allVideos = [];

function getBgMusic() {
    return window.bgMusic || document.getElementById('bgMusic');
}

// 暂停所有其他视频
function pauseAllOtherVideos(currentVideo) {
    allVideos.forEach(video => {
        if (video !== currentVideo && !video.paused) {
            video.pause();
        }
    });
}

// 视频控制函数
function setupVideoControl(videoId, wrapperId) {
    const video = document.getElementById(videoId);
    const videoWrapper = document.getElementById(wrapperId);

    if (!video || !videoWrapper) return;
    if (video.dataset.videoControlReady === 'true') return;

    video.dataset.videoControlReady = 'true';
    videoWrapper.dataset.videoControlReady = 'true';
    video.preload = video.getAttribute('preload') || 'metadata';

    // 将视频添加到全局列表
    allVideos.push(video);

    // 创建双击提示元素
    let hint = videoWrapper.querySelector('.video-hint');
    if (!hint) {
        hint = document.createElement('div');
        hint.className = 'video-hint';
        hint.textContent = '双击全屏查看';
        videoWrapper.appendChild(hint);
    }

    // 检查视频加载状态
    video.addEventListener('loadeddata', () => {
        console.log(`${videoId} 加载完成，时长:`, video.duration, '秒');
    });

    video.addEventListener('error', (e) => {
        console.error(`${videoId} 加载错误:`, e, '错误代码:', video.error);
    });

    // 初始状态设为暂停
    video.pause();
    videoWrapper.classList.add('paused');

    // 单击计数器，用于区分单击和双击
    let clickCount = 0;
    let clickTimer = null;

    // 显示双击提示
    let hintTimeout;
    const showHint = () => {
        hint.classList.remove('show');
        // 强制重绘
        void hint.offsetWidth;
        hint.classList.add('show');

        // 清除之前的定时器
        if (hintTimeout) {
            clearTimeout(hintTimeout);
        }

        // 2.5秒后移除show类
        hintTimeout = setTimeout(() => {
            hint.classList.remove('show');
        }, 2500);
    };

    // 视频播放/暂停切换
    const togglePlay = (e) => {
        e.stopPropagation();
        e.preventDefault();

        clickCount++;

        if (clickTimer) {
            clearTimeout(clickTimer);
        }

        // 延迟执行，等待可能的第二次点击
        clickTimer = setTimeout(() => {
            if (clickCount === 1) {
                // 单击：播放/暂停
                if (video.paused) {
                    // 暂停所有其他视频
                    pauseAllOtherVideos(video);

                    video.play()
                        .then(() => {
                            console.log(`✓ ${videoId} 开始播放`);
                            videoWrapper.classList.remove('paused');
                            // 视频播放时暂停背景音乐
                            const bgMusic = getBgMusic();
                            if (bgMusic) {
                                bgMusic.pause();
                            }
                            // 显示双击提示
                            showHint();
                        })
                        .catch(err => {
                            console.error(`✗ ${videoId} 播放失败:`, err);
                        });
                } else {
                    video.pause();
                    console.log(`✓ ${videoId} 已暂停`);
                    videoWrapper.classList.add('paused');
                    // 检查是否所有视频都暂停了，如果是则恢复背景音乐
                    const allPaused = allVideos.every(v => v.paused);
                    const bgMusic = getBgMusic();
                    if (allPaused && bgMusic) {
                        bgMusic.play().catch(err => console.log('背景音乐播放失败:', err));
                    }
                }
            }
            // 双击由lightbox.js处理
            clickCount = 0;
        }, 250);
    };

    // 监听播放事件
    video.addEventListener('play', () => {
        // 暂停所有其他视频
        pauseAllOtherVideos(video);
        videoWrapper.classList.remove('paused');
        const bgMusic = getBgMusic();
        if (bgMusic) {
            bgMusic.pause();
        }
    });

    // 监听暂停事件
    video.addEventListener('pause', () => {
        videoWrapper.classList.add('paused');
        // 检查是否所有视频都暂停了
        const allPaused = allVideos.every(v => v.paused);
        const bgMusic = getBgMusic();
        if (allPaused && bgMusic) {
            bgMusic.play().catch(err => console.log('背景音乐播放失败:', err));
        }
    });

    // 添加点击事件
    video.addEventListener('click', togglePlay);
    videoWrapper.addEventListener('click', togglePlay);
}

// 自动检测并初始化所有视频
document.addEventListener('DOMContentLoaded', () => {
    // 查找所有包含视频的wrapper
    const videoWrappers = document.querySelectorAll('[id^="videoWrapper"]');

    videoWrappers.forEach(wrapper => {
        const video = wrapper.querySelector('video');
        if (video && video.id && wrapper.id) {
            setupVideoControl(video.id, wrapper.id);
        }
    });

    window.setupVideoControl = setupVideoControl;
});
