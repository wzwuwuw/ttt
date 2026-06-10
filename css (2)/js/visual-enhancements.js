// ==================== 视觉增强：取色背景 / 音乐唱片 / 结尾精修 ====================
(function () {
    const colorCache = new Map();

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function rgbToCss(color, alpha = 1) {
        return `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;
    }

    function mix(color, target, amount) {
        return {
            r: Math.round(color.r + (target.r - color.r) * amount),
            g: Math.round(color.g + (target.g - color.g) * amount),
            b: Math.round(color.b + (target.b - color.b) * amount)
        };
    }

    function isUsablePixel(r, g, b, a) {
        const brightness = (r + g + b) / 3;
        return a > 180 && brightness > 24 && brightness < 242;
    }

    async function getImageColor(img) {
        const src = img.currentSrc || img.src;
        if (!src) return null;
        if (colorCache.has(src)) return colorCache.get(src);

        if (!img.complete) {
            await new Promise(resolve => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
            });
        }

        try {
            const canvas = document.createElement('canvas');
            const size = 18;
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, size, size);
            const pixels = ctx.getImageData(0, 0, size, size).data;
            let r = 0;
            let g = 0;
            let b = 0;
            let count = 0;

            for (let i = 0; i < pixels.length; i += 4) {
                if (!isUsablePixel(pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3])) continue;
                r += pixels[i];
                g += pixels[i + 1];
                b += pixels[i + 2];
                count++;
            }

            if (!count) return null;

            const base = {
                r: clamp(Math.round(r / count), 42, 215),
                g: clamp(Math.round(g / count), 42, 215),
                b: clamp(Math.round(b / count), 42, 215)
            };
            colorCache.set(src, base);
            return base;
        } catch (e) {
            return null;
        }
    }

    function getMappedImageColor(img) {
        if (!window.PHOTO_TONES || !img) return null;

        const rawSrc = img.getAttribute('src') || '';
        const normalized = rawSrc.replace(/\\/g, '/');
        const fileName = normalized.split('/').pop();
        const tone = window.PHOTO_TONES[normalized] || window.PHOTO_TONES[`img/${fileName}`];
        if (!tone) return null;

        const source = tone.dominant || tone.average;
        return {
            r: source[0],
            g: source[1],
            b: source[2]
        };
    }

    async function updatePhotoTone() {
        const activePage = document.querySelector('.page.active');
        const mainContainer = document.getElementById('mainContainer');
        if (!activePage || !mainContainer || mainContainer.style.display === 'none') return;

        const img = activePage.querySelector('.image-wrapper img');
        if (!img) return;

        const color = await getImageColor(img) || getMappedImageColor(img);
        if (!color || !activePage.classList.contains('active')) return;

        const warm = mix(color, { r: 255, g: 174, b: 188 }, 0.36);
        const deep = mix(color, { r: 24, g: 20, b: 34 }, 0.62);
        const soft = mix(color, { r: 245, g: 246, b: 255 }, 0.52);
        const photoUrl = img.currentSrc || img.src;

        document.documentElement.style.setProperty('--memory-page-bg',
            `radial-gradient(circle at 28% 18%, ${rgbToCss(soft, 0.50)}, transparent 34%),
             radial-gradient(circle at 78% 30%, ${rgbToCss(warm, 0.44)}, transparent 38%),
             linear-gradient(135deg, ${rgbToCss(deep, 1)} 0%, ${rgbToCss(color, 0.94)} 52%, ${rgbToCss(warm, 1)} 100%)`);
        document.documentElement.style.setProperty('--memory-accent', rgbToCss(warm, 1));
        document.documentElement.style.setProperty('--memory-accent-soft', rgbToCss(soft, 0.62));
        document.documentElement.style.setProperty('--memory-page-photo', `url("${photoUrl.replace(/"/g, '%22')}")`);
        mainContainer.classList.add('memory-toned');
    }

    function observeActivePage() {
        const pages = Array.from(document.querySelectorAll('.page'));
        if (!pages.length) return;

        const observer = new MutationObserver(() => {
            window.setTimeout(updatePhotoTone, 80);
        });

        pages.forEach(page => observer.observe(page, {
            attributes: true,
            attributeFilter: ['class']
        }));

        window.setTimeout(updatePhotoTone, 500);
    }

    function buildMusicDock() {
        if (document.getElementById('musicDock')) return;

        const dock = document.createElement('div');
        dock.className = 'music-dock';
        dock.id = 'musicDock';
        dock.innerHTML = `
            <button class="music-disc" type="button" aria-label="播放或暂停背景音乐">
                <span class="music-disc-core"></span>
            </button>
            <div class="music-meta">
                <span class="music-kicker">BGM</span>
                <span class="music-title">背景音乐</span>
            </div>
            <button class="music-next" type="button" aria-label="切换下一首">›</button>
        `;
        document.body.appendChild(dock);

        const title = dock.querySelector('.music-title');
        const disc = dock.querySelector('.music-disc');
        const next = dock.querySelector('.music-next');

        function render() {
            const state = window.musicPlayer && window.musicPlayer.getState
                ? window.musicPlayer.getState()
                : { name: '背景音乐', paused: true };
            title.textContent = state.name || '背景音乐';
            dock.classList.toggle('is-paused', !!state.paused);
            dock.classList.toggle('is-playing', !state.paused);
        }

        disc.addEventListener('click', () => {
            if (window.musicPlayer) {
                window.musicPlayer.toggle();
                window.setTimeout(render, 80);
            }
        });

        next.addEventListener('click', () => {
            if (window.musicPlayer) {
                window.musicPlayer.playNext();
                window.setTimeout(render, 80);
            }
        });

        window.addEventListener('music:trackchange', render);
        window.addEventListener('music:playstate', render);

        const mainContainer = document.getElementById('mainContainer');
        function syncVisibility() {
            const visible = mainContainer && mainContainer.style.display !== 'none';
            dock.classList.toggle('is-visible', !!visible);
        }

        if (mainContainer) {
            new MutationObserver(syncVisibility).observe(mainContainer, {
                attributes: true,
                attributeFilter: ['style']
            });
        }

        syncVisibility();
        render();
    }

    function enhanceEnding() {
        const finalMessage = document.getElementById('finalMessage');
        if (!finalMessage) return;

        finalMessage.classList.add('final-message-polished');
        finalMessage.querySelectorAll('.final-paragraph').forEach((p, index) => {
            p.style.setProperty('--paragraph-index', index);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        observeActivePage();
        buildMusicDock();
        enhanceEnding();
    });
})();
