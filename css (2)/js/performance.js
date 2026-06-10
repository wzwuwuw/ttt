// ==================== 性能与运行模式保护 ====================
(function () {
    const params = new URLSearchParams(window.location.search);
    const devMode = params.has('dev') || safeStorageGet('devMode') === '1';
    const reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.APP_CONFIG = {
        devMode,
        reduceMotion
    };

    if (!devMode) {
        console.log = function () { };
        console.info = function () { };
    }

    function safeStorageGet(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    function tuneImages() {
        const images = Array.from(document.querySelectorAll('img'));
        images.forEach((img, index) => {
            img.decoding = 'async';
            if (!img.loading) img.loading = 'lazy';
            if (index === 0) {
                img.loading = 'eager';
                img.fetchPriority = 'high';
            }
        });
    }

    function tuneVideos() {
        const pages = Array.from(document.querySelectorAll('.page'));
        const activeIndex = pages.findIndex(page => page.classList.contains('active'));

        pages.forEach((page, index) => {
            const isNearby = activeIndex === -1 || Math.abs(index - activeIndex) <= 1;
            page.querySelectorAll('video').forEach(video => {
                video.preload = isNearby ? 'metadata' : 'none';
            });
        });
    }

    function observePageChanges() {
        const pages = Array.from(document.querySelectorAll('.page'));
        if (!pages.length) return;

        const observer = new MutationObserver(() => {
            window.requestAnimationFrame(tuneVideos);
        });

        pages.forEach(page => {
            observer.observe(page, {
                attributes: true,
                attributeFilter: ['class']
            });
        });
    }

    function loadDevNav() {
        if (!devMode) return;
        if (document.querySelector('script[data-dev-nav]')) return;

        const script = document.createElement('script');
        script.src = 'js/dev-nav.js';
        script.dataset.devNav = 'true';
        document.body.appendChild(script);
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (reduceMotion) document.body.classList.add('reduce-motion');

        tuneImages();
        tuneVideos();
        observePageChanges();
        loadDevNav();
        window.setTimeout(tuneVideos, 0);
    });

    window.addEventListener('load', tuneVideos);
})();
