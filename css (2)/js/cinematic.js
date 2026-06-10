/* =====================================================================
   cinematic.js —— 电影级氛围升级（独立模块，不侵入原有 main.js / preface.js / ending.js）
   功能模块：
     1. 全局氛围层注入（暗角 / 颗粒 / 光斑 / 翻页闪光）
     2. 欢迎页升级：深空星河 + 流星 + 诗意主标题 + 仪式感按钮
     3. 前记页升级：章节副标题
     4. 章节过场屏：当年份切换时（2022→2023→2024→2025），全屏弹出
     5. 关键页面识别：自动给重要日期的页加 .cine-pivotal（呼吸光晕、长镜头）
     6. 翻页闪光：每次翻页瞬间整屏短暂提亮
     7. 结尾"我想你了"：心跳脉动 + SVG 光丝 + 心形粒子扩散
     8. 回忆海升级：心情标签（鼠标悬停显示当时心情）
   ===================================================================== */

(function () {
    'use strict';

    // ---------- 全局状态 ----------
    const state = {
        chapterShowing: false,          // 章节屏是否正在显示
        pendingTypewriter: null,        // 章节屏期间被推迟的 typewriter
        currentYear: null,              // 当前页对应年份
        chapterShownYears: new Set(),   // 已展示过的年份（避免重复）
        heartbeatPlayed: false,         // 心跳音是否已播放过
        observer: null,
    };

    // ---------- 章节文案 ----------
    const CHAPTERS = {
        2022: {
            roman: 'Chapter Ⅰ',
            year: '2022',
            subtitle: '初遇之春',
            poem: '愿此后的所有风  都是为我而来'
        },
        2023: {
            roman: 'Chapter Ⅱ',
            year: '2023',
            subtitle: '并肩同行',
            poem: '春有百花秋有月  夏有凉风冬有雪'
        },
        2024: {
            roman: 'Chapter Ⅲ',
            year: '2024',
            subtitle: '山高水长',
            poem: '我们走过的每一程  都是我所有的春夏秋冬'
        },
        2025: {
            roman: 'Chapter Ⅳ',
            year: '2025',
            subtitle: '是我们的故事 还是我的回忆',
            poem: '我会一直 一直记得'
        }
    };

    // 关键页面 page-id 列表（重要的情感节点）
    const PIVOTAL_PAGE_IDS = new Set([
        '7',   // 在一起的第一天
        '8',   // 第一次官宣
        '18',  // 生日
        '19',  // 2023新年
        '37',  // 2024新年
        '56',  // 9.6 你给我准备的
        '64',  // (按需补充)
        '75',  // 吵得最凶的一次
        '76'   // 我去找你复合
    ]);

    // 修正某些页面的"实际所属年份"（原 HTML 中第5页日期文本笔误）
    const PAGE_ID_YEAR_FIX = {
        '5': '2022'  // 第5页页面文本写的是"2024年04月11日"，但内容实际属于 2022 年
    };

    // 每页的心情标签（用于 hover 显示）—— 简单按页码大类
    const MOOD_TAGS = ['💗 那时心动', '✨ 春日相遇', '🌙 想见你', '🌸 一起走过', '🎈 笑得很傻', '📷 想留下你', '🌊 我很喜欢你', '☕ 刚刚好', '🍃 平凡日常', '🎶 那年那首歌', '💌 偷偷想你', '🌌 我们的星'];

    // ---------- 工具 ----------
    function $(sel, root) { return (root || document).querySelector(sel); }
    function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
    function rand(min, max) { return Math.random() * (max - min) + min; }
    function isMobile() { return window.matchMedia('(max-width: 768px)').matches; }
    function reducedMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

    // ====================================================================
    // 1. 全局氛围层（一进 DOM 就注入，不影响欢迎页交互）
    // ====================================================================
    function injectAmbientLayers() {
        // 暗角
        if (!$('.cine-vignette')) {
            const v = document.createElement('div');
            v.className = 'cine-vignette';
            document.body.appendChild(v);
        }
        // 胶片颗粒
        if (!$('.cine-grain')) {
            const g = document.createElement('div');
            g.className = 'cine-grain';
            document.body.appendChild(g);
        }
        // 光斑漂浮
        if (!$('.cine-bokeh')) {
            const b = document.createElement('div');
            b.className = 'cine-bokeh';
            const dotCount = isMobile() ? 8 : 14;
            for (let i = 0; i < dotCount; i++) {
                const dot = document.createElement('div');
                dot.className = 'cine-bokeh-dot';
                const sz = rand(80, 220);
                dot.style.width = sz + 'px';
                dot.style.height = sz + 'px';
                const startX = rand(-15, 115) + 'vw';
                const startY = rand(-15, 115) + 'vh';
                dot.style.left = startX;
                dot.style.top = startY;
                dot.style.setProperty('--x0', '0px');
                dot.style.setProperty('--y0', '0px');
                dot.style.setProperty('--x1', rand(-120, 120) + 'px');
                dot.style.setProperty('--y1', rand(-120, 120) + 'px');
                dot.style.setProperty('--x2', rand(-180, 180) + 'px');
                dot.style.setProperty('--y2', rand(-180, 180) + 'px');
                dot.style.setProperty('--dur', rand(18, 32).toFixed(1) + 's');
                dot.style.setProperty('--delay', rand(0, 12).toFixed(1) + 's');
                dot.style.setProperty('--maxOpacity', rand(0.18, 0.6).toFixed(2));
                b.appendChild(dot);
            }
            document.body.appendChild(b);
        }
        // 翻页闪光层
        if (!$('.cine-flash')) {
            const f = document.createElement('div');
            f.className = 'cine-flash';
            f.id = 'cineFlash';
            document.body.appendChild(f);
        }
        document.body.classList.add('cine-ready');
    }

    function triggerFlash(isYearJump) {
        const f = document.getElementById('cineFlash');
        if (!f) return;
        f.classList.remove('flashing', 'cine-flash-year');
        // 强制 reflow
        void f.offsetWidth;
        if (isYearJump) f.classList.add('cine-flash-year');
        f.classList.add('flashing');
        setTimeout(() => {
            f.classList.remove('flashing', 'cine-flash-year');
        }, isYearJump ? 1700 : 900);
    }

    // ====================================================================
    // 2. 欢迎页升级：深空 + 星河 + 流星 + 诗意标题
    // ====================================================================
    function enhanceWelcomePage() {
        const wp = $('#welcomePage');
        if (!wp) return;
        wp.classList.add('cine-welcome');

        // 银河光带
        if (!$('.cine-galaxy', wp)) {
            const g = document.createElement('div');
            g.className = 'cine-galaxy';
            wp.insertBefore(g, wp.firstChild);
        }

        // 星河画布
        let canvas = $('.cine-starfield', wp);
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.className = 'cine-starfield';
            wp.insertBefore(canvas, wp.firstChild);
        }

        // 主标题区域（HTML 中已经预先插入，则直接读取；否则注入）
        let hero = $('.cine-hero', wp);
        if (!hero) {
            hero = document.createElement('div');
            hero.className = 'cine-hero';
            hero.innerHTML = `
                <div class="cine-hero-tag"><span>OUR STORY · 1147 DAYS</span></div>
                <h1 class="cine-hero-title">
                    <span class="cine-hero-line">是我们的故事</span>
                    <span class="cine-hero-line cine-hero-line-2">还是我的回忆</span>
                </h1>
                <div class="cine-hero-divider"></div>
                <div class="cine-hero-subtitle">致 林珍珠</div>
                <div class="cine-hero-quote">那些大大小小的瞬间 都好好地记在我心里</div>
            `;
            // 插入到按钮之前
            const btn = $('#welcomeBtn');
            wp.insertBefore(hero, btn);
        }

        // 升级按钮
        const btn = $('#welcomeBtn');
        if (btn) {
            btn.classList.add('cine-cta');
            btn.innerHTML = `<span>开 启 回 忆</span><span class="cine-cta-arrow">→</span>`;
        }

        // 底部回车提示
        if (!$('.cine-hero-hint', wp)) {
            const hint = document.createElement('div');
            hint.className = 'cine-hero-hint';
            hint.innerHTML = `按 <span class="cine-hint-key">Enter</span> 进入  ·  按 <span class="cine-hint-key">←</span> <span class="cine-hint-key">→</span> 翻页`;
            wp.appendChild(hint);
        }

        // 启动星河 + 流星
        startStarfield(canvas);

        // 让回车键也能触发"点我"
        const onKey = function (e) {
            if (e.key === 'Enter' && $('#welcomePage') && !$('#welcomePage').classList.contains('fade-out')) {
                btn && btn.click();
                document.removeEventListener('keydown', onKey);
            }
        };
        document.addEventListener('keydown', onKey);
    }

    function startStarfield(canvas) {
        const ctx = canvas.getContext('2d');
        let stars = [];
        let meteors = [];
        let stopped = false;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        function resize() {
            canvas.width = canvas.clientWidth * dpr;
            canvas.height = canvas.clientHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            buildStars();
        }

        function buildStars() {
            stars = [];
            const w = canvas.clientWidth, h = canvas.clientHeight;
            const count = isMobile() ? 90 : 180;
            for (let i = 0; i < count; i++) {
                stars.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: Math.random() * 1.4 + 0.2,
                    a: Math.random() * 0.7 + 0.3,
                    s: Math.random() * 0.8 + 0.2,
                    tw: Math.random() * Math.PI * 2
                });
            }
        }

        function spawnMeteor() {
            if (stopped) return;
            const w = canvas.clientWidth, h = canvas.clientHeight;
            // 起点：屏幕上方随机，方向向右下
            meteors.push({
                x: Math.random() * w * 0.7 + w * 0.1,
                y: -20,
                vx: rand(2, 4.5),
                vy: rand(2, 4.5),
                len: rand(80, 180),
                life: 1,
                decay: rand(0.006, 0.012)
            });
            const next = rand(2200, 5000);
            setTimeout(spawnMeteor, next);
        }

        function step() {
            if (stopped) return;
            const w = canvas.clientWidth, h = canvas.clientHeight;
            ctx.clearRect(0, 0, w, h);

            // 星星
            for (const s of stars) {
                s.tw += 0.04 * s.s;
                const a = s.a * (0.6 + 0.4 * Math.sin(s.tw));
                ctx.beginPath();
                ctx.fillStyle = `rgba(255,235,245,${a.toFixed(3)})`;
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
                // 大星点带轻微光晕
                if (s.r > 1) {
                    ctx.beginPath();
                    ctx.fillStyle = `rgba(255,200,220,${(a * 0.18).toFixed(3)})`;
                    ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // 流星
            meteors = meteors.filter(m => m.life > 0);
            for (const m of meteors) {
                m.x += m.vx;
                m.y += m.vy;
                m.life -= m.decay;
                const tailX = m.x - m.vx * m.len / 6;
                const tailY = m.y - m.vy * m.len / 6;
                const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
                grad.addColorStop(0, `rgba(255,235,245,${m.life.toFixed(3)})`);
                grad.addColorStop(0.6, `rgba(255,180,210,${(m.life * 0.5).toFixed(3)})`);
                grad.addColorStop(1, `rgba(255,200,220,0)`);
                ctx.beginPath();
                ctx.strokeStyle = grad;
                ctx.lineWidth = 2;
                ctx.lineCap = 'round';
                ctx.moveTo(m.x, m.y);
                ctx.lineTo(tailX, tailY);
                ctx.stroke();
            }

            requestAnimationFrame(step);
        }

        resize();
        window.addEventListener('resize', resize);
        requestAnimationFrame(step);
        // 1.5s 后开始流星
        setTimeout(spawnMeteor, 1500);

        // 当欢迎页隐藏后停止
        const wp = $('#welcomePage');
        if (wp) {
            const obs = new MutationObserver(() => {
                if (wp.style.display === 'none' || wp.classList.contains('fade-out')) {
                    setTimeout(() => { stopped = true; }, 1500);
                    obs.disconnect();
                }
            });
            obs.observe(wp, { attributes: true, attributeFilter: ['style', 'class'] });
        }
    }

    // ====================================================================
    // 3. 前记页升级
    // ====================================================================
    function enhancePrefacePage() {
        const pf = $('#preface');
        if (!pf) return;
        pf.classList.add('cine-preface');

        if (!$('.cine-preface-tag', pf)) {
            const tag = document.createElement('div');
            tag.className = 'cine-preface-tag';
            tag.innerHTML = `<span>CHAPTER 0  ·  致 你</span>`;
            pf.appendChild(tag);
        }
    }

    // ====================================================================
    // 4. 章节过场屏
    // ====================================================================
    function ensureChapterOverlay() {
        let ov = $('#chapterOverlay');
        if (ov) return ov;
        ov = document.createElement('div');
        ov.className = 'chapter-overlay';
        ov.id = 'chapterOverlay';
        ov.innerHTML = `
            <div class="chapter-overlay-roman" id="chapterRoman"></div>
            <div class="chapter-overlay-year" id="chapterYear"></div>
            <div class="chapter-overlay-line"></div>
            <div class="chapter-overlay-subtitle" id="chapterSubtitle"></div>
            <div class="chapter-overlay-poem" id="chapterPoem"></div>
        `;
        document.body.appendChild(ov);
        return ov;
    }

    function showChapter(yearKey) {
        const c = CHAPTERS[yearKey];
        if (!c) return;
        if (state.chapterShownYears.has(yearKey)) return; // 仅展示一次
        state.chapterShownYears.add(yearKey);

        const ov = ensureChapterOverlay();
        $('#chapterRoman', ov).textContent = c.roman;
        $('#chapterYear', ov).textContent = c.year;
        $('#chapterSubtitle', ov).textContent = c.subtitle;
        $('#chapterPoem', ov).textContent = c.poem;

        ov.classList.remove('leaving');
        // 强制 reflow
        void ov.offsetWidth;
        ov.classList.add('show');
        state.chapterShowing = true;

        // 暂停 typewriter（避免在过场屏背后浪费动画）
        pauseTypewriterDuring();

        // 跳过键盘监听（Esc / 空格 / Enter 都可提前结束）
        let dismissed = false;
        const dismiss = () => {
            if (dismissed) return;
            dismissed = true;
            clearTimeout(autoLeaveTimer);
            doLeave();
        };
        const onKey = (e) => {
            if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                dismiss();
            }
        };
        document.addEventListener('keydown', onKey);
        ov.addEventListener('click', dismiss, { once: true });

        function doLeave() {
            ov.classList.add('leaving');
            ov.classList.remove('show');
            document.removeEventListener('keydown', onKey);
            setTimeout(() => {
                ov.classList.remove('leaving');
                state.chapterShowing = false;
                resumePendingTypewriter();
            }, 1500);
        }

        const autoLeaveTimer = setTimeout(doLeave, 4500);
    }

    // ====================================================================
    // 5. 关键页面识别 + 翻页闪光 + 章节屏触发
    //   通过 MutationObserver 监听 .page.active 切换
    // ====================================================================
    function markPivotalPages() {
        $$('.page').forEach(pg => {
            const id = pg.getAttribute('data-page-id');
            if (PIVOTAL_PAGE_IDS.has(id)) {
                pg.classList.add('cine-pivotal');
            }
        });
    }

    function getYearFromDateText(text) {
        if (!text) return null;
        const m = text.match(/(\d{4})/);
        return m ? m[1] : null;
    }

    function setupPageObserver() {
        const container = $('.container') || document.body;
        const obs = new MutationObserver(mutations => {
            for (const m of mutations) {
                if (m.type !== 'attributes' || m.attributeName !== 'class') continue;
                const tgt = m.target;
                if (!tgt.classList || !tgt.classList.contains('page')) continue;
                if (!tgt.classList.contains('active')) continue;

                onPageActivated(tgt);
            }
        });
        obs.observe(container, {
            subtree: true,
            attributes: true,
            attributeFilter: ['class']
        });
        state.observer = obs;
    }

    function onPageActivated(page) {
        const pageId = page.getAttribute('data-page-id');
        const dateEl = page.querySelector('.page-date');
        const dateText = dateEl ? dateEl.textContent : '';
        let year = getYearFromDateText(dateText);

        // 应用修正映射（避免第5页笔误把章节 Ⅲ 提前弹出）
        if (PAGE_ID_YEAR_FIX[pageId]) {
            year = PAGE_ID_YEAR_FIX[pageId];
        }

        // 是否为正向年份跳变
        const yearJumpForward = year && state.currentYear
            && parseInt(year, 10) > parseInt(state.currentYear, 10);

        // 翻页闪光（年份跳变时使用更长的闪光）
        triggerFlash(yearJumpForward);

        // 章节屏正在显示时，不再触发新章节（防止重复 / 抢占）
        if (state.chapterShowing) {
            if (year) state.currentYear = year;
            return;
        }

        // 当出现新年份且字典里有定义时，弹出章节屏
        if (year && CHAPTERS[year] && !state.chapterShownYears.has(year)) {
            showChapter(year);
        }

        if (year) state.currentYear = year;
    }

    // ====================================================================
    // 6. typewriter 化隐：章节屏期间暂停打字机
    //    通过 hook window.typewriterEffect.show，让章节屏期间任何打字机调用都被推迟
    // ====================================================================
    function hookTypewriter() {
        if (!window.typewriterEffect || window.typewriterEffect.__cineHooked) return;
        const origShow = window.typewriterEffect.show;
        if (typeof origShow !== 'function') return;
        window.typewriterEffect.show = function (page, speed) {
            if (state.chapterShowing) {
                // 章节屏期间，把请求暂存
                state.pendingTypewriter = { page, speed };
                return;
            }
            return origShow.call(window.typewriterEffect, page, speed);
        };
        window.typewriterEffect.__cineHooked = true;
    }

    function pauseTypewriterDuring() {
        if (!window.typewriterEffect) return;
        // 立即清除可能正在进行的 typewriter
        if (window.typewriterEffect.clearTimers) {
            window.typewriterEffect.clearTimers();
        }
        // 把当前 active 页面记下并 reset，章节屏结束后再 show
        const activePage = $('.page.active');
        if (activePage && window.typewriterEffect.reset) {
            window.typewriterEffect.reset(activePage);
        }
        if (!state.pendingTypewriter) {
            state.pendingTypewriter = { page: activePage, speed: 80 };
        }
    }

    function resumePendingTypewriter() {
        if (!window.typewriterEffect) { state.pendingTypewriter = null; return; }
        const pending = state.pendingTypewriter;
        const page = (pending && pending.page) || $('.page.active');
        const speed = (pending && pending.speed) || 80;
        state.pendingTypewriter = null;
        if (!page) return;
        // 直接调用原始（非 hook）实现：因为 hook 会再次因 chapterShowing 而推迟
        // chapterShowing 此刻已是 false，hook 也会直通；为保险起见使用 setTimeout 延后
        setTimeout(() => {
            if (window.typewriterEffect && window.typewriterEffect.show) {
                window.typewriterEffect.show(page, speed);
            }
        }, 220);
    }

    // ====================================================================
    // 7. 结尾"我想你了"升级：心跳 + 光丝 + 心形粒子
    // ====================================================================
    function enhanceFinalMessage() {
        const finalMsg = $('#finalMessage');
        const finalChars = $('.final-chars', finalMsg);
        if (!finalMsg || !finalChars) return;

        // 当 finalMessage 加上 .show 时，启动升级
        const obs = new MutationObserver(() => {
            if (finalMsg.classList.contains('show') && !finalMsg.classList.contains('cine-final-active')) {
                finalMsg.classList.add('cine-final-active');
                // 心跳节奏（CSS 控制，加 class 即可）
                finalChars.classList.add('cine-heartbeat');

                // 注入 SVG 光丝（连接四个字）
                injectHeartThread(finalChars);

                // 心跳音（合成）
                playHeartbeatSound();
            }
        });
        obs.observe(finalMsg, { attributes: true, attributeFilter: ['class'] });
    }

    function injectHeartThread(parent) {
        if (parent.querySelector('.cine-heart-thread')) return;
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'cine-heart-thread');
        svg.setAttribute('viewBox', '0 0 600 200');
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.innerHTML = `
            <defs>
                <linearGradient id="cineThreadGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%"  stop-color="#fff" stop-opacity="0.2"/>
                    <stop offset="50%" stop-color="#ffb6d4" stop-opacity="1"/>
                    <stop offset="100%" stop-color="#fff" stop-opacity="0.2"/>
                </linearGradient>
            </defs>
            <path d="M40,140 Q100,80 200,120 Q300,160 400,90 Q500,40 560,120" />
        `;
        parent.style.position = 'relative';
        parent.appendChild(svg);
    }

    // 心跳合成音（用 WebAudio，避免引入额外资源）
    function playHeartbeatSound() {
        if (state.heartbeatPlayed) return;
        state.heartbeatPlayed = true;
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            const ac = new Ctx();

            // 心跳由两个低频"砰"组成
            function thump(time, gain) {
                const o = ac.createOscillator();
                const g = ac.createGain();
                o.frequency.setValueAtTime(80, time);
                o.frequency.exponentialRampToValueAtTime(35, time + 0.18);
                g.gain.setValueAtTime(0, time);
                g.gain.linearRampToValueAtTime(gain, time + 0.02);
                g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
                o.connect(g); g.connect(ac.destination);
                o.start(time); o.stop(time + 0.25);
            }

            // 4 拍心跳
            const start = ac.currentTime + 0.1;
            const beat = 1.5;
            for (let i = 0; i < 4; i++) {
                thump(start + i * beat,         0.55);
                thump(start + i * beat + 0.24,  0.40);
            }
        } catch (e) {
            // 静默失败
            console.warn('心跳音失败：', e);
        }
    }

    // ====================================================================
    // 8. 回忆海升级：心情标签
    // ====================================================================
    function enhanceMemoryArchive() {
        const archive = $('#memoryArchivePage');
        if (!archive) return;

        // 当 gallery 内容变化时，给每个媒体加心情标签
        const gallery = $('#memoryArchiveGallery', archive);
        if (!gallery) return;

        const tagify = () => {
            // 收集所有候选宿主：直接子元素 + 显式标记的 .memory-archive-item
            const hosts = new Set();
            Array.from(gallery.children).forEach(c => hosts.add(c));
            $$('.memory-archive-item', gallery).forEach(c => hosts.add(c));

            let idx = 0;
            hosts.forEach(item => {
                if (!item || item.querySelector('.memory-mood-tag')) return;
                // 跳过非展示性容器（如纯文字 loader）
                if (item.tagName === 'BR' || item.tagName === 'SCRIPT') return;

                // 如果直接是 img/video，包一层
                let host = item;
                if (host.tagName === 'IMG' || host.tagName === 'VIDEO') {
                    if (host.parentElement && host.parentElement !== gallery
                        && host.parentElement.children.length === 1) {
                        host = host.parentElement;
                    } else {
                        const wrap = document.createElement('div');
                        wrap.style.position = 'relative';
                        wrap.style.display = 'inline-block';
                        host.parentNode.insertBefore(wrap, host);
                        wrap.appendChild(host);
                        host = wrap;
                    }
                }
                if (getComputedStyle(host).position === 'static') {
                    host.style.position = 'relative';
                }
                const tag = document.createElement('div');
                tag.className = 'memory-mood-tag';
                tag.textContent = MOOD_TAGS[idx % MOOD_TAGS.length];
                host.appendChild(tag);
                idx++;
            });
        };

        // 监听 gallery 内容变化
        const obs = new MutationObserver(() => {
            // 节流
            clearTimeout(state._tagDebounce);
            state._tagDebounce = setTimeout(tagify, 200);
        });
        obs.observe(gallery, { childList: true, subtree: true });
        // 立刻执行一次
        setTimeout(tagify, 300);
    }

    // ====================================================================
    // 9. 启动
    // ====================================================================
    function init() {
        injectAmbientLayers();
        enhanceWelcomePage();
        enhancePrefacePage();
        ensureChapterOverlay();
        markPivotalPages();
        setupPageObserver();
        enhanceFinalMessage();
        enhanceMemoryArchive();

        // hook typewriter（如果尚未就绪，再尝试几次）
        let attempts = 0;
        const tryHook = () => {
            hookTypewriter();
            if (window.typewriterEffect && window.typewriterEffect.__cineHooked) return;
            if (++attempts < 10) setTimeout(tryHook, 200);
        };
        tryHook();

        // 当 mainContainer 第一次 display 变成 block 时，立即弹"开场章节屏 2022"
        // 这样章节屏会在前记淡出的过程中覆盖整个画面，再淡出后呈现第1页，过渡更具仪式感
        const mainCt = $('#mainContainer');
        if (mainCt) {
            const obs = new MutationObserver(() => {
                if (mainCt.style.display !== 'none') {
                    if (!state.chapterShownYears.has('2022')) {
                        showChapter('2022');
                        state.currentYear = '2022';
                    }
                    obs.disconnect();
                }
            });
            obs.observe(mainCt, { attributes: true, attributeFilter: ['style'] });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // 暴露给外部（调试用）
    window.cinematic = {
        showChapter,
        triggerFlash,
        state
    };
})();
