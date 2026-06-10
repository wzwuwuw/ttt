// ==================== 欢迎页漂浮爱心粒子 ====================
// 在欢迎页背景持续生成缓慢上浮的小爱心，点击"点我"后自动停止

(function () {
    function init() {
        const welcomePage = document.getElementById('welcomePage');
        if (!welcomePage) return;

        // 创建装载爱心的容器
        const container = document.createElement('div');
        container.className = 'welcome-hearts';
        welcomePage.insertBefore(container, welcomePage.firstChild);

        const symbols = ['❤', '♡', '♥', '💕', '💖'];
        let intervalId = null;
        let stopped = false;

        function spawnHeart() {
            if (stopped) return;
            // 欢迎页淡出后停止
            if (welcomePage.classList.contains('fade-out')) {
                stop();
                return;
            }

            const heart = document.createElement('span');
            heart.className = 'welcome-heart';
            heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.fontSize = (14 + Math.random() * 22) + 'px';
            heart.style.animationDuration = (7 + Math.random() * 6) + 's';
            heart.style.opacity = (0.55 + Math.random() * 0.45).toFixed(2);
            // 上升过程中的左右漂移量（CSS 变量）
            heart.style.setProperty('--sway', (Math.random() * 80 - 40) + 'px');
            container.appendChild(heart);

            // 动画结束后自动移除，避免 DOM 堆积
            setTimeout(() => heart.remove(), 14000);
        }

        function stop() {
            if (stopped) return;
            stopped = true;
            if (intervalId) { clearInterval(intervalId); intervalId = null; }
            // 2 秒后清理残留 DOM
            setTimeout(() => container.remove(), 2200);
        }

        // 首屏先批量生成几个，避免开始空白
        for (let i = 0; i < 6; i++) {
            setTimeout(spawnHeart, i * 250);
        }

        // 之后持续生成
        intervalId = setInterval(spawnHeart, 500);

        // 点击"点我"后停止生成
        const welcomeBtn = document.getElementById('welcomeBtn');
        if (welcomeBtn) {
            welcomeBtn.addEventListener('click', stop, { once: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
