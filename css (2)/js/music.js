// ==================== 背景音乐控制 ====================
const bgMusic = document.getElementById('bgMusic');
window.bgMusic = bgMusic;
const musicPlaylist = [
    'music/背景音乐.mp3',
    'music/背景音乐2.mp3',
    'music/背景音乐3.mp3',
    'music/背景音乐4.mp3',
    'music/背景音乐5.mp3'
];
let currentMusicIndex = 0;
let isFading = false;

function getCurrentTrackName() {
    return `背景音乐 ${currentMusicIndex + 1}`;
}

function notifyMusicChange(eventName) {
    window.dispatchEvent(new CustomEvent(eventName, {
        detail: {
            index: currentMusicIndex,
            total: musicPlaylist.length,
            src: musicPlaylist[currentMusicIndex],
            name: getCurrentTrackName(),
            paused: bgMusic.paused
        }
    }));
}

// 淡入效果
function fadeIn(duration = 2000) {
    if (isFading) return;
    isFading = true;
    
    bgMusic.volume = 0;
    const targetVolume = 0.6; // 目标音量
    const steps = 50; // 分步数
    const stepDuration = duration / steps;
    const volumeStep = targetVolume / steps;
    
    let currentStep = 0;
    const fadeInterval = setInterval(() => {
        currentStep++;
        bgMusic.volume = Math.min(volumeStep * currentStep, targetVolume);
        
        if (currentStep >= steps) {
            clearInterval(fadeInterval);
            isFading = false;
        }
    }, stepDuration);
}

// 淡出效果
function fadeOut(duration = 2000) {
    if (isFading) return;
    isFading = true;
    
    const startVolume = bgMusic.volume;
    const steps = 50;
    const stepDuration = duration / steps;
    const volumeStep = startVolume / steps;
    
    let currentStep = 0;
    const fadeInterval = setInterval(() => {
        currentStep++;
        bgMusic.volume = Math.max(startVolume - (volumeStep * currentStep), 0);
        
        if (currentStep >= steps) {
            clearInterval(fadeInterval);
            bgMusic.pause();
            isFading = false;
        }
    }, stepDuration);
}

// 加载并播放当前音乐
function playCurrentMusic() {
    bgMusic.src = musicPlaylist[currentMusicIndex];
    bgMusic.volume = 0; // 初始音量为0
    bgMusic.play()
        .then(() => {
            console.log('正在播放:', musicPlaylist[currentMusicIndex]);
            fadeIn(); // 播放后淡入
            notifyMusicChange('music:trackchange');
            notifyMusicChange('music:playstate');
        })
        .catch(err => console.log('背景音乐播放失败:', err));
}

// 播放下一首音乐
function playNextMusic() {
    currentMusicIndex = (currentMusicIndex + 1) % musicPlaylist.length;
    console.log('切换到下一首音乐，索引:', currentMusicIndex);
    // 直接播放下一首，不需要淡出（因为ended事件表示已经播放完了）
    playCurrentMusic();
}

function toggleMusic() {
    if (!bgMusic.src) {
        playCurrentMusic();
        return true;
    }

    if (bgMusic.paused) {
        bgMusic.play()
            .then(() => {
                fadeIn(800);
                notifyMusicChange('music:playstate');
            })
            .catch(err => console.log('背景音乐播放失败:', err));
        return true;
    }

    bgMusic.pause();
    notifyMusicChange('music:playstate');
    return false;
}

// 监听音乐播放结束事件
bgMusic.addEventListener('ended', () => {
    console.log('当前音乐播放完毕，切换到下一首');
    playNextMusic();
});

bgMusic.addEventListener('pause', () => notifyMusicChange('music:playstate'));
bgMusic.addEventListener('play', () => notifyMusicChange('music:playstate'));

window.musicPlayer = {
    playCurrent: playCurrentMusic,
    playNext: playNextMusic,
    toggle: toggleMusic,
    getState: () => ({
        index: currentMusicIndex,
        total: musicPlaylist.length,
        src: musicPlaylist[currentMusicIndex],
        name: getCurrentTrackName(),
        paused: bgMusic.paused
    })
};

// 尝试自动播放背景音乐
function tryAutoPlay() {
    bgMusic.src = musicPlaylist[currentMusicIndex];
    bgMusic.volume = 0; // 初始音量为0
    bgMusic.play()
        .then(() => {
            console.log('✓ 背景音乐自动播放成功');
            fadeIn(); // 自动播放成功后淡入
        })
        .catch(err => {
            console.log('自动播放被阻止，等待用户交互');
            // 如果自动播放失败，等待用户任何交互
            const startMusic = () => {
                playCurrentMusic();
                document.removeEventListener('click', startMusic);
                document.removeEventListener('touchstart', startMusic);
                document.removeEventListener('keydown', startMusic);
            };
            document.addEventListener('click', startMusic, { once: true });
            document.addEventListener('touchstart', startMusic, { once: true });
            document.addEventListener('keydown', startMusic, { once: true });
        });
}

// 页面加载完成后立即尝试播放
tryAutoPlay();
