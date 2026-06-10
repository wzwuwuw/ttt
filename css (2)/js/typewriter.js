// ==================== 文字入场动效（多种效果随机） ====================

// 存储当前动画ID
let currentAnimationId = null;
let isAnimating = false;
let isTypingComplete = true; // 动画是否完成
let lastEffectName = null;    // 上一次使用的效果，避免连续重复
let isTypewriterInitialized = false;

/**
 * 所有可用的文字入场效果
 * 每种效果定义：
 *   - init(span):     动画开始前，每个 span 的初始隐藏状态
 *   - show(span):     动画触发后，每个 span 的目标显示状态
 *   - transition:     CSS transition 属性
 *   - delayFactor:    每字符延迟倍率（基于传入的 baseDelay）
 *   - whole:          是否整段一次性显示（true 时忽略每字符延迟）
 */
const TEXT_EFFECTS = {
    // 1. 原打字机：逐字从下淡入
    typewriter: {
        init: (s) => { s.style.opacity = '0'; s.style.transform = 'translateY(10px)'; s.style.filter = ''; },
        show: (s) => { s.style.opacity = '1'; s.style.transform = 'translateY(0)'; },
        transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
        delayFactor: 1,
    },
    // 2. 模糊到清晰
    blurIn: {
        init: (s) => { s.style.opacity = '0'; s.style.transform = ''; s.style.filter = 'blur(8px)'; },
        show: (s) => { s.style.opacity = '1'; s.style.filter = 'blur(0)'; },
        transition: 'opacity 0.45s ease-out, filter 0.45s ease-out',
        delayFactor: 0.9,
    },
    // 3. 弹跳入场
    bounce: {
        init: (s) => { s.style.opacity = '0'; s.style.transform = 'translateY(-22px) scale(0.6)'; s.style.filter = ''; },
        show: (s) => { s.style.opacity = '1'; s.style.transform = 'translateY(0) scale(1)'; },
        transition: 'opacity 0.3s ease-out, transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
        delayFactor: 1.1,
    },
    // 4. 左侧滑入
    slideLeft: {
        init: (s) => { s.style.opacity = '0'; s.style.transform = 'translateX(-22px)'; s.style.filter = ''; },
        show: (s) => { s.style.opacity = '1'; s.style.transform = 'translateX(0)'; },
        transition: 'opacity 0.3s ease-out, transform 0.35s ease-out',
        delayFactor: 0.9,
    },
    // 5. 缩放弹出
    zoomIn: {
        init: (s) => { s.style.opacity = '0'; s.style.transform = 'scale(0)'; s.style.filter = ''; },
        show: (s) => { s.style.opacity = '1'; s.style.transform = 'scale(1)'; },
        transition: 'opacity 0.3s ease-out, transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        delayFactor: 0.8,
    },
    // 6. 翻转入场
    flipIn: {
        init: (s) => { s.style.opacity = '0'; s.style.transform = 'rotateY(90deg)'; s.style.filter = ''; },
        show: (s) => { s.style.opacity = '1'; s.style.transform = 'rotateY(0)'; },
        transition: 'opacity 0.4s ease-out, transform 0.5s ease-out',
        delayFactor: 1,
    },
    // 7. 整段柔和淡入（无逐字）
    fadeWhole: {
        init: (s) => { s.style.opacity = '0'; s.style.transform = 'translateY(15px)'; s.style.filter = ''; },
        show: (s) => { s.style.opacity = '1'; s.style.transform = 'translateY(0)'; },
        transition: 'opacity 0.8s ease-out, transform 0.8s ease-out',
        delayFactor: 0,
        whole: true,
    },
};

// 随机挑选一种效果，避免与上一次相同
function pickEffect() {
    const names = Object.keys(TEXT_EFFECTS);
    const pool = names.filter(n => n !== lastEffectName);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    lastEffectName = chosen;
    return TEXT_EFFECTS[chosen];
}

// 清除所有动画
function clearAllTimers() {
    if (currentAnimationId !== null) {
        cancelAnimationFrame(currentAnimationId);
        currentAnimationId = null;
    }
    isAnimating = false;
}

// 将文本包裹成单个字符的 span
function wrapTextInSpans() {
    const textElements = document.querySelectorAll('.text-content p');

    textElements.forEach(element => {
        if (element.dataset.typewriterWrapped === 'true') return;

        const text = element.dataset.text || element.textContent.trim();
        element.textContent = ''; // 清空原文本
        element.setAttribute('data-text', text); // 保存原文本
        element.dataset.typewriterWrapped = 'true';

        // 将每个字符包裹在 span 中
        text.split('').forEach(char => {
            const span = document.createElement('span');
            // 如果是空格，使用 &nbsp; 确保显示
            if (char === ' ') {
                span.innerHTML = '&nbsp;';
            } else {
                span.textContent = char;
            }
            // 设置初始样式
            span.style.display = 'inline-block';
            span.style.opacity = '0';
            span.style.transform = 'translateY(10px)';
            element.appendChild(span);
        });
    });
}

// 显示文字动效（随机选择一种入场效果）
function showTextWithTypewriter(pageElement, delay = 50) {
    const textElement = pageElement.querySelector('.text-content p');
    if (!textElement) return;

    const spans = textElement.querySelectorAll('span');
    if (spans.length === 0) return;

    // 先清除之前的所有动画
    clearAllTimers();

    // 标记正在动画和未完成
    isAnimating = true;
    isTypingComplete = false;

    // 随机挑一种效果
    const effect = pickEffect();
    const perCharDelay = delay * (effect.delayFactor || 1);

    // 先把所有字符复位到该效果的初始状态
    spans.forEach(span => {
        span.style.display = 'inline-block';
        span.style.transition = 'none';
        effect.init(span);
    });

    // 强制一次重排，确保初始状态被浏览器应用
    void textElement.offsetWidth;

    // 整段一次性显示：所有 span 同时过渡
    if (effect.whole) {
        spans.forEach(span => {
            span.style.transition = effect.transition;
            effect.show(span);
        });
        // 等待动画结束标记完成
        setTimeout(() => {
            isAnimating = false;
            isTypingComplete = true;
        }, 900);
        return;
    }

    // 逐字入场：使用 rAF 控制节奏
    let currentIndex = 0;
    let lastTime = performance.now();

    function animateNextChar(currentTime) {
        if (!isAnimating) return;

        const elapsed = currentTime - lastTime;
        if (elapsed >= perCharDelay && currentIndex < spans.length) {
            const span = spans[currentIndex];
            span.style.transition = effect.transition;
            // 强制重排再触发过渡
            void span.offsetWidth;
            effect.show(span);

            currentIndex++;
            lastTime = currentTime;
        }

        if (currentIndex < spans.length && isAnimating) {
            currentAnimationId = requestAnimationFrame(animateNextChar);
        } else {
            currentAnimationId = null;
            isAnimating = false;
            isTypingComplete = true;
        }
    }

    currentAnimationId = requestAnimationFrame(animateNextChar);
}

// 检查打字是否完成
function isTypingFinished() {
    return isTypingComplete;
}

// 强制标记打字完成（用于跳转调试等场景）
function forceFinish() {
    clearAllTimers();
    isTypingComplete = true;
}

// 重置文字显示状态
function resetTextDisplay(pageElement) {
    // 先清除所有动画
    clearAllTimers();

    const textElement = pageElement.querySelector('.text-content p');
    if (!textElement) return;

    const spans = textElement.querySelectorAll('span');
    spans.forEach(span => {
        // 移除所有动画、过渡和滤镜（避免不同效果之间残留）
        span.style.animation = 'none';
        span.style.transition = 'none';
        span.style.display = 'inline-block';
        span.style.opacity = '0';
        span.style.transform = 'translateY(10px)';
        span.style.filter = '';
    });
}

// 初始化打字机效果
function initTypewriter() {
    if (isTypewriterInitialized) return;

    console.log('初始化打字机效果...');
    wrapTextInSpans();
    isTypewriterInitialized = true;

    // 验证所有文字是否被正确包裹
    const textElements = document.querySelectorAll('.text-content p');
    textElements.forEach((element, index) => {
        const spans = element.querySelectorAll('span');
        console.log(`页面 ${index + 1}: ${spans.length} 个字符`);
    });

}

// 重置所有页面的文字状态
function resetAllPages() {
    clearAllTimers();
    const allPages = document.querySelectorAll('.page');
    allPages.forEach(page => {
        const textElement = page.querySelector('.text-content p');
        if (!textElement) return;

        const spans = textElement.querySelectorAll('span');
        spans.forEach(span => {
            span.style.animation = 'none';
            span.style.transition = 'none';
            span.style.display = 'inline-block';
            span.style.opacity = '0';
            span.style.transform = 'translateY(10px)';
            span.style.filter = '';
        });
    });
}

// 导出函数供其他模块使用
window.typewriterEffect = {
    show: showTextWithTypewriter,
    reset: resetTextDisplay,
    resetAll: resetAllPages,
    init: initTypewriter,
    clearTimers: clearAllTimers,
    isFinished: isTypingFinished,
    forceFinish: forceFinish,
    isInitialized: () => isTypewriterInitialized
};
