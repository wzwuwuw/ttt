// 滚动提示功能
(function () {
    'use strict';

    // 检测容器是否可滚动
    function isScrollable(element) {
        return element.scrollHeight > element.clientHeight;
    }

    // 为可滚动容器添加提示
    function addScrollHint(container) {
        // 检查是否已经有提示
        if (container.querySelector('.scroll-hint')) {
            return;
        }

        // 创建提示元素
        const hint = document.createElement('div');
        hint.className = 'scroll-hint';
        hint.innerHTML = `
            <span class="scroll-hint-icon">↓</span>
            <span class="scroll-hint-text">可以往下拖动哟</span>
        `;

        // 使用 requestAnimationFrame 避免布局跳动
        requestAnimationFrame(() => {
            container.appendChild(hint);

            // 延迟显示提示
            setTimeout(() => {
                if (isScrollable(container)) {
                    hint.classList.add('show');
                }
            }, 800);
        });

        // 滚动时隐藏提示
        let scrollTimeout;
        container.addEventListener('scroll', function () {
            hint.classList.remove('show');

            clearTimeout(scrollTimeout);

            // 如果还没滚到底部，3秒后再次显示
            scrollTimeout = setTimeout(() => {
                const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 50;
                if (!isAtBottom && isScrollable(container)) {
                    hint.classList.add('show');
                }
            }, 3000);
        });

        // 鼠标悬停时隐藏提示
        container.addEventListener('mouseenter', function () {
            hint.classList.remove('show');
        });

        // 鼠标离开后如果还能滚动则显示提示
        container.addEventListener('mouseleave', function () {
            setTimeout(() => {
                const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 50;
                if (!isAtBottom && isScrollable(container)) {
                    hint.classList.add('show');
                }
            }, 1000);
        });
    }

    // 初始化滚动提示
    function initScrollHints() {
        const selectors = [
            '.image-gallery',
            '.image-gallery-two',
            '.image-gallery-multi',
            '.image-gallery-equal',
            '.image-gallery-video-top',
            '.page-content-wrapper',
            '.text-content'
        ];

        // 获取当前活动页面
        const activePage = document.querySelector('.page.active');
        if (!activePage) return;

        // 为活动页面中的可滚动容器添加提示
        selectors.forEach(selector => {
            const containers = activePage.querySelectorAll(selector);
            containers.forEach(container => {
                if (isScrollable(container)) {
                    addScrollHint(container);
                }
            });
        });
    }

    // 清除所有滚动提示
    function clearScrollHints() {
        const hints = document.querySelectorAll('.scroll-hint');
        hints.forEach(hint => hint.remove());
    }

    // 页面切换时重新初始化
    function onPageChange() {
        clearScrollHints();
        setTimeout(initScrollHints, 500);
    }

    // 监听页面加载
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            setTimeout(initScrollHints, 1000);
        });
    } else {
        setTimeout(initScrollHints, 1000);
    }

    // 监听导航按钮点击
    document.addEventListener('click', function (e) {
        if (e.target.closest('.nav-btn') || e.target.closest('.page-dot')) {
            onPageChange();
        }
    });

    // 监听窗口大小变化
    let resizeTimeout;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            clearScrollHints();
            initScrollHints();
        }, 300);
    });

    // 暴露到全局以便其他脚本调用
    window.refreshScrollHints = function () {
        clearScrollHints();
        setTimeout(initScrollHints, 100);
    };

})();
