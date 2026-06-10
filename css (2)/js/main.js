// ==================== 页面切换功能 ====================
let currentPageIndex = 0;
let isTransitioning = false;

// 所有可用的动画效果
const animations = [
    'fade',      // 淡入淡出
    'slide',     // 滑动
    'flip',      // 翻页
    'zoom',      // 缩放
    'rotate'     // 旋转
];

let pages, totalPages, prevBtn, nextBtn, pageDots;

// 随机选择动画（确保连续3个页面中没有重复）
function getRandomAnimation(previousAnimations = []) {
    // 如果没有历史记录，直接随机返回
    if (previousAnimations.length === 0) {
        return animations[Math.floor(Math.random() * animations.length)];
    }

    // 获取可用的动画（排除最近2个页面使用的动画）
    const availableAnimations = animations.filter(anim => !previousAnimations.includes(anim));

    // 如果有可用动画，从中随机选择
    if (availableAnimations.length > 0) {
        return availableAnimations[Math.floor(Math.random() * availableAnimations.length)];
    }

    // 如果没有可用动画（理论上不会发生，因为有5种动画），随机返回
    return animations[Math.floor(Math.random() * animations.length)];
}

// 显示指定页面
function showPage(index) {
    // 检查是否正在过渡、是否是当前页面、或打字机效果是否完成
    if (isTransitioning || index === currentPageIndex) return;

    // 如果打字机效果未完成，不允许翻页
    if (window.typewriterEffect && !window.typewriterEffect.isFinished()) {
        console.log('打字机效果未完成，请等待...', 'isFinished:', window.typewriterEffect.isFinished());
        showTypingHint();
        return;
    }

    isTransitioning = true;

    // 播放翻页音效
    if (window.soundManager) {
        window.soundManager.playPageTurn();
    }

    // 立即清除所有打字机动画
    if (window.typewriterEffect && window.typewriterEffect.clearTimers) {
        window.typewriterEffect.clearTimers();
    }

    // 暂停所有视频
    pauseAllVideos();

    // 确定切换方向
    const direction = index > currentPageIndex ? 'next' : 'prev';

    // 移除旧页面的active状态
    const previousPage = pages[currentPageIndex];
    previousPage.classList.remove('active');
    if (direction === 'next') {
        previousPage.classList.add('prev');
    }

    // 立即重置旧页面的文字显示
    if (window.typewriterEffect) {
        window.typewriterEffect.reset(previousPage);
    }

    // 更新当前页面索引
    currentPageIndex = index;

    // 在激活新页面前，先确保图片已应用旋转效果（防止跳动）
    if (window.initPinEffect) {
        window.initPinEffect();
    }

    // 激活新页面（保持原有的动画类）
    const newPage = pages[currentPageIndex];
    newPage.classList.remove('prev');
    newPage.classList.add('active');

    // 添加背景色渐变过渡
    transitionBackgroundColor(currentPageIndex);

    // 立即重置新页面的文字状态
    if (window.typewriterEffect) {
        window.typewriterEffect.reset(newPage);
    }

    // 显示新页面的文字（打字机效果）
    if (window.typewriterEffect) {
        // 添加打字中的视觉提示
        prevBtn.classList.add('typing-in-progress');
        nextBtn.classList.add('typing-in-progress');

        setTimeout(() => {
            window.typewriterEffect.show(newPage, 80);

            // 监听打字机完成
            const checkTypingComplete = setInterval(() => {
                if (window.typewriterEffect.isFinished()) {
                    clearInterval(checkTypingComplete);
                    // 移除打字中的视觉提示
                    prevBtn.classList.remove('typing-in-progress');
                    nextBtn.classList.remove('typing-in-progress');
                }
            }, 100);
        }, 600);
    }

    // 更新按钮状态
    updateButtonStates();

    // 动画结束后解除过渡锁定（但打字机可能还在进行）
    setTimeout(() => {
        isTransitioning = false;

        // 刷新滚动提示
        if (window.refreshScrollHints) {
            window.refreshScrollHints();
        }
    }, 1200);
}

// 更新导航按钮状态
function updateButtonStates() {
    prevBtn.disabled = currentPageIndex === 0;
    // 不禁用最后一页的nextBtn，因为它用于触发结尾动画
    // nextBtn.disabled = currentPageIndex === totalPages - 1;
    nextBtn.disabled = false;

    // 如果是最后一页，改变按钮文字提示
    if (currentPageIndex === totalPages - 1) {
        nextBtn.title = '查看结尾';
    } else {
        nextBtn.title = '下一页';
    }

    updatePageDots();
    updatePageProgress();
}

// 更新页面选择器状态
function updatePageDots() {
    const dots = pageDots.querySelectorAll('.page-dot');
    dots.forEach((dot, index) => {
        if (index === currentPageIndex) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
}

// 更新页面进度指示器
function updatePageProgress() {
    const currentPageSpan = document.getElementById('currentPage');
    const progressBarFill = document.getElementById('progressBarFill');

    if (currentPageSpan && progressBarFill) {
        // 更新页码显示（从1开始）
        currentPageSpan.textContent = currentPageIndex + 1;

        // 更新进度条宽度
        const progress = ((currentPageIndex + 1) / totalPages) * 100;
        progressBarFill.style.width = `${progress}%`;
    }
}

// 暂停所有视频
function pauseAllVideos() {
    const allVideos = document.querySelectorAll('video');
    allVideos.forEach(v => {
        if (!v.paused) {
            v.pause();
            console.log('切换页面，暂停视频');
        }
    });
}

// 初始化页面选择器
function initPageSelector() {
    pages.forEach((page, index) => {
        const dot = document.createElement('div');
        dot.className = 'page-dot';
        dot.setAttribute('data-page', `${index + 1}`);

        if (index === currentPageIndex) {
            dot.classList.add('active');
        }

        dot.addEventListener('click', () => {
            showPage(index);
        });

        pageDots.appendChild(dot);
    });
}

// ==================== 事件监听 ====================
let touchStartX = 0;
let touchEndX = 0;

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0 && currentPageIndex < totalPages - 1) {
            showPage(currentPageIndex + 1);
        } else if (diff < 0 && currentPageIndex > 0) {
            showPage(currentPageIndex - 1);
        }
    }
}

function initEventListeners() {
    // 按钮点击事件
    prevBtn.addEventListener('click', () => {
        if (currentPageIndex > 0) {
            showPage(currentPageIndex - 1);
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentPageIndex < totalPages - 1) {
            showPage(currentPageIndex + 1);
        } else if (currentPageIndex === totalPages - 1) {
            // 到达最后一页，触发结尾动画
            if (window.endingAnimation) {
                window.endingAnimation.start();
            }
        }
    });

    // 键盘导航
    document.addEventListener('keydown', (e) => {
        if (isTransitioning) return;

        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            if (currentPageIndex > 0) showPage(currentPageIndex - 1);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            if (currentPageIndex < totalPages - 1) showPage(currentPageIndex + 1);
        }
    });

    // 触摸滑动支持
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
}

// ==================== 全屏沉浸式体验 ====================
function initFullscreen() {
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    const navigation = document.querySelector('.navigation');
    const pageSelector = document.getElementById('pageSelector');
    const mainContainer = document.getElementById('mainContainer');

    if (!fullscreenBtn) return;

    // 点击全屏按钮
    fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('无法进入全屏模式:', err);
            });
        } else {
            document.exitFullscreen();
        }
    });

    // 监听全屏状态变化
    document.addEventListener('fullscreenchange', () => {
        const svg = fullscreenBtn.querySelector('svg');

        if (document.fullscreenElement) {
            // 进入全屏状态
            console.log('进入沉浸式全屏模式');

            // 更改图标为退出全屏
            svg.innerHTML = '<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>';

            // 添加全屏模式类
            mainContainer.classList.add('fullscreen-mode');

            // 隐藏UI元素
            const soundBtn = document.getElementById('soundBtn');
            if (navigation) navigation.classList.add('hidden');
            if (pageSelector) pageSelector.classList.add('hidden');
            if (soundBtn) soundBtn.classList.add('hidden');
            fullscreenBtn.classList.add('fullscreen-active');

        } else {
            // 退出全屏状态
            console.log('退出沉浸式全屏模式');

            // 更改图标为进入全屏
            svg.innerHTML = '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>';

            // 移除全屏模式类
            mainContainer.classList.remove('fullscreen-mode');

            // 显示UI元素
            const soundBtn = document.getElementById('soundBtn');
            if (navigation) navigation.classList.remove('hidden');
            if (pageSelector) pageSelector.classList.remove('hidden');
            if (soundBtn) soundBtn.classList.remove('hidden');
            fullscreenBtn.classList.remove('fullscreen-active');
        }
    });

    // 鼠标移动显示/隐藏UI（仅在全屏模式下）
    let hideUITimeout;
    let isMouseMoving = false;

    document.addEventListener('mousemove', () => {
        if (!document.fullscreenElement) return;

        // 显示UI
        if (!isMouseMoving) {
            isMouseMoving = true;
            if (navigation) navigation.classList.remove('auto-hidden');
            if (pageSelector) pageSelector.classList.remove('auto-hidden');
            fullscreenBtn.classList.remove('auto-hidden');
        }

        // 清除之前的定时器
        clearTimeout(hideUITimeout);

        // 3秒后自动隐藏UI
        hideUITimeout = setTimeout(() => {
            if (document.fullscreenElement) {
                if (navigation) navigation.classList.add('auto-hidden');
                if (pageSelector) pageSelector.classList.add('auto-hidden');
                fullscreenBtn.classList.add('auto-hidden');
                isMouseMoving = false;
            }
        }, 3000);
    });

    // 按ESC键退出全屏
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.fullscreenElement) {
            document.exitFullscreen();
        }
    });
}

// ==================== 音效控制 ====================
function initSoundControl() {
    const soundBtn = document.getElementById('soundBtn');

    if (!soundBtn) return;

    // 单击：开关音效
    soundBtn.addEventListener('click', (e) => {
        if (window.soundManager) {
            const enabled = window.soundManager.toggle();

            // 更新按钮样式
            if (enabled) {
                soundBtn.classList.remove('muted');
                const currentType = window.soundManager.getCurrentSoundType();
                soundBtn.title = `音效：${currentType.icon} ${currentType.name}`;
            } else {
                soundBtn.classList.add('muted');
                soundBtn.title = '音效：关闭';
            }

            // 播放点击音效（如果开启）
            if (enabled && window.soundManager) {
                window.soundManager.playClick();
            }
        }
    });

    // 右键：切换音效类型
    soundBtn.addEventListener('contextmenu', (e) => {
        e.preventDefault();

        if (window.soundManager && window.soundManager.enabled) {
            const newType = window.soundManager.cycleSoundType();
            soundBtn.title = `音效：${newType.icon} ${newType.name}`;

            // 显示切换提示
            showSoundTypeHint(newType);
        }
    });

    // 初始化按钮标题
    if (window.soundManager) {
        const currentType = window.soundManager.getCurrentSoundType();
        soundBtn.title = `音效：${currentType.icon} ${currentType.name}`;
    }
}

// 显示音效类型切换提示
function showSoundTypeHint(soundType) {
    // 创建提示元素
    let hint = document.getElementById('soundTypeHint');

    if (!hint) {
        hint = document.createElement('div');
        hint.id = 'soundTypeHint';
        hint.className = 'sound-type-hint';
        document.body.appendChild(hint);
    }

    hint.textContent = `${soundType.icon} ${soundType.name}`;
    hint.classList.remove('show');

    // 强制重绘
    void hint.offsetWidth;
    hint.classList.add('show');

    // 2秒后隐藏
    setTimeout(() => {
        hint.classList.remove('show');
    }, 2000);
}

// ==================== 初始化 ====================
// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 初始化 DOM 元素引用
    pages = document.querySelectorAll('.page');
    totalPages = pages.length;
    prevBtn = document.getElementById('prevBtn');
    nextBtn = document.getElementById('nextBtn');
    pageDots = document.getElementById('pageDots');

    // 初始化事件监听器
    initEventListeners();

    // 初始化页面选择器
    initPageSelector();

    // 初始化页面进度
    updatePageProgress();

    // 初始化全屏功能
    initFullscreen();

    // 初始化音效控制
    initSoundControl();

    // 为所有页面随机分配动画类（确保连续3个页面中没有重复）
    const pageAnimations = []; // 记录每页的动画

    pages.forEach((page, index) => {
        // 获取前两个页面的动画
        const previousAnimations = [];
        if (index >= 1) previousAnimations.push(pageAnimations[index - 1]);
        if (index >= 2) previousAnimations.push(pageAnimations[index - 2]);

        // 选择一个不重复的动画
        const randomAnimation = getRandomAnimation(previousAnimations);
        pageAnimations.push(randomAnimation);

        page.classList.add(`animation-${randomAnimation}`);
    });

    // 初始化打字机效果
    if (window.typewriterEffect) {
        window.typewriterEffect.init();
    }
});

// ==================== 打字机未完成提示 ====================
function showTypingHint() {
    // 检查是否已存在提示
    let hint = document.getElementById('typingHint');

    if (!hint) {
        // 创建提示元素
        hint = document.createElement('div');
        hint.id = 'typingHint';
        hint.className = 'typing-hint';
        hint.textContent = '笨蛋 还没有看完我写的呢';
        document.body.appendChild(hint);
    }

    // 先确保移除 show 类
    hint.classList.remove('show');

    // 使用 requestAnimationFrame 确保重绘
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            // 添加显示动画
            hint.classList.add('show');

            // 2秒后自动隐藏（渐隐）
            setTimeout(() => {
                hint.classList.remove('show');
            }, 2000);
        });
    });
}


// ==================== 页面背景色渐变过渡 ====================
function transitionBackgroundColor(pageIndex) {
    const mainContainer = document.getElementById('mainContainer');
    if (!mainContainer) return;

    // 定义每个页面的背景色（与CSS中的渐变对应）
    const backgroundColors = [
        'linear-gradient(135deg, #FF9A8B 0%, #FF6A88 100%)',      // 页面1
        'linear-gradient(135deg, #304352 0%, #d7d2cc 100%)',      // 页面2
        'linear-gradient(135deg, #43C6AC 0%, #191654 100%)',      // 页面3
        'linear-gradient(135deg, #c31432 0%, #240b36 100%)',      // 页面4
        'linear-gradient(135deg, #FAD961 0%, #F76B1C 100%)',      // 页面5
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',      // 页面6
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',      // 页面7
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',      // 页面8
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',      // 页面9
        'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',      // 页面10
        'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',      // 页面11
        'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',      // 页面12
        'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',      // 页面13
        'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',      // 页面14
        'linear-gradient(135deg, #ff6e7f 0%, #bfe9ff 100%)',      // 页面15
        'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',      // 页面16
        'linear-gradient(135deg, #f8b500 0%, #fceabb 100%)',      // 页面17
        'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',      // 页面18
        'linear-gradient(135deg, #fdcbf1 0%, #e6dee9 100%)',      // 页面19
        'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',      // 页面20
        'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)',      // 页面21
        'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',      // 页面22
        'linear-gradient(135deg, #fddb92 0%, #d1fdff 100%)'       // 页面23
    ];

    // 获取对应页面的背景色
    const newBackground = backgroundColors[pageIndex % backgroundColors.length];

    // 添加过渡效果
    mainContainer.style.transition = 'background 1.2s ease';
    mainContainer.style.background = newBackground;
}

