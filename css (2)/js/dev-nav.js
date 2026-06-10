// ==================== 开发调试导航 ====================
// 用法：
//   - 右上角固定面板可直接点击跳转
//   - 快捷键 `~`（反引号）切换面板显示/隐藏
//   - 快捷键 Ctrl+B 直接重放 "我想你了" 粒子效果
// 注意：这是纯调试工具，生产上线前可从 index.html 移除此脚本引用

(function () {
    // ---------- 样式注入 ----------
    const styles = `
        #devNav {
            position: fixed;
            top: 12px;
            right: 12px;
            z-index: 99999;
            width: 240px;
            background: rgba(25, 15, 40, 0.92);
            color: #f5f5f5;
            font-family: 'SF Mono', 'Consolas', monospace;
            font-size: 12px;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid rgba(255, 182, 193, 0.35);
            user-select: none;
        }
        /* 强制恢复光标（原站点全局 cursor:none 用于爱心光标效果） */
        #devNav, #devNav * { cursor: auto !important; }
        #devNav button, #devNav [data-action] { cursor: pointer !important; }
        #devNav input { cursor: text !important; }
        #devNav.collapsed .dev-nav-body { display: none; }
        #devNav.collapsed { width: auto; }
        .dev-nav-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 12px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            cursor: pointer;
        }
        #devNav.collapsed .dev-nav-head { border-bottom: none; }
        .dev-nav-title {
            font-weight: 600;
            letter-spacing: 1px;
            color: #ffb6c1;
        }
        .dev-nav-toggle {
            background: none;
            border: none;
            color: #fff;
            cursor: pointer;
            font-size: 14px;
            padding: 0 4px;
        }
        .dev-nav-body {
            padding: 10px 12px 12px;
            max-height: 75vh;
            overflow-y: auto;
        }
        .dev-nav-section {
            margin-bottom: 10px;
        }
        .dev-nav-section-title {
            color: rgba(255, 255, 255, 0.5);
            font-size: 10px;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            margin-bottom: 6px;
        }
        .dev-nav-btn {
            display: inline-block;
            background: rgba(255, 255, 255, 0.08);
            color: #f5f5f5;
            border: 1px solid rgba(255, 255, 255, 0.15);
            padding: 6px 10px;
            border-radius: 6px;
            margin: 3px 3px 3px 0;
            cursor: pointer;
            font-size: 11px;
            font-family: inherit;
            transition: all 0.2s ease;
        }
        .dev-nav-btn:hover {
            background: rgba(255, 182, 193, 0.25);
            border-color: rgba(255, 182, 193, 0.5);
            transform: translateY(-1px);
        }
        .dev-nav-btn.primary {
            background: linear-gradient(135deg, #ff6b9d, #764ba2);
            border-color: #ffb6c1;
            color: #fff;
            font-weight: 600;
        }
        .dev-nav-btn.primary:hover {
            box-shadow: 0 0 14px rgba(255, 182, 193, 0.6);
        }
        .dev-nav-input {
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: #fff;
            padding: 5px 8px;
            border-radius: 5px;
            width: 46px;
            font-family: inherit;
            font-size: 11px;
        }
        .dev-nav-grid {
            display: grid;
            grid-template-columns: repeat(6, 1fr);
            gap: 3px;
        }
        .dev-nav-grid .dev-nav-btn {
            margin: 0;
            padding: 5px 0;
            text-align: center;
            font-size: 10px;
        }
        .dev-nav-hint {
            color: rgba(255, 255, 255, 0.45);
            font-size: 10px;
            margin-top: 6px;
            line-height: 1.5;
        }
    `;
    const styleEl = document.createElement('style');
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);

    // ---------- 工具函数 ----------
    function hideAllOverlays() {
        // 强制标记打字机为"已完成"，绕过 showPage 的拦截
        if (window.typewriterEffect) {
            if (window.typewriterEffect.forceFinish) {
                window.typewriterEffect.forceFinish();
            } else if (window.typewriterEffect.clearTimers) {
                window.typewriterEffect.clearTimers();
            }
        }
        // 移除已弹出的"还没有看完我写的"提示
        const hint = document.getElementById('typingHint');
        if (hint) hint.classList.remove('show');
        // 清理粒子实例
        if (window._activeParticleText) {
            try { window._activeParticleText.destroy(); } catch (e) { /* noop */ }
        }
        // 重置所有 .final-char 状态
        document.querySelectorAll('.final-char').forEach(c => {
            c.classList.remove('particle-complete');
            c.style.opacity = '';
            c.style.transition = '';
            c.style.transform = '';
        });
        // 重置 .final-chars 容器
        const finalChars = document.querySelector('.final-chars');
        if (finalChars) {
            finalChars.style.opacity = '';
            finalChars.style.transform = '';
            finalChars.style.transition = '';
            finalChars.classList.remove('compact');
        }

        // 一批 overlay 元素统一隐藏
        const ids = [
            'welcomePage', 'regretPage', 'endingPage', 'sorryPage',
            'togetherPage', 'likeAllPage', 'alwaysWithYouPage',
            'finalMessage', 'farewellMessage', 'loveMessage',
        ];
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.style.display = 'none';
            el.classList.remove('show', 'fade-out', 'leaving', 'show-text', 'show-buttons', 'active');
            el.style.opacity = '';
            el.style.pointerEvents = '';
        });
        // 前记页（class选择）
        const preface = document.querySelector('.preface');
        if (preface) {
            preface.style.display = 'none';
            preface.classList.remove('fade-out');
        }
        // 结尾动画根容器
        const endingAnim = document.getElementById('endingAnimation');
        if (endingAnim) endingAnim.classList.remove('active');

        // 暂停所有视频
        document.querySelectorAll('video').forEach(v => {
            try { v.pause(); } catch (e) { /* noop */ }
        });
    }

    function showStoryArea() {
        const wrapper = document.querySelector('.pages-wrapper, .book-container, .story-container');
        if (wrapper) wrapper.style.display = '';
    }

    // ---------- 场景跳转 ----------
    const actions = {
        welcome() {
            hideAllOverlays();
            const w = document.getElementById('welcomePage');
            if (w) {
                w.style.display = 'flex';
                w.style.opacity = '1';
            }
        },
        preface() {
            hideAllOverlays();
            const p = document.querySelector('.preface');
            if (p) {
                p.style.display = 'flex';
                p.style.opacity = '1';
            }
        },
        story(pageNum) {
            hideAllOverlays();
            showStoryArea();
            // showPage 使用 0-indexed
            const idx = Math.max(0, pageNum - 1);
            if (typeof window.showPage === 'function') {
                window.showPage(idx);
            } else {
                // 直接切换 .page.active
                document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
                const target = document.querySelector(`.page[data-page-id="${pageNum}"]`);
                if (target) target.classList.add('active');
            }
        },
        regret() {
            hideAllOverlays();
            if (typeof window.showRegretPage === 'function') window.showRegretPage();
            else console.warn('showRegretPage 未定义');
        },
        anniversary() {
            hideAllOverlays();
            const endingAnim = document.getElementById('endingAnimation');
            if (endingAnim) endingAnim.classList.add('active');
            if (typeof window.showAnniversary === 'function') window.showAnniversary(0);
            else console.warn('showAnniversary 未定义');
        },
        sorry() {
            hideAllOverlays();
            if (typeof window.showSorryPage === 'function') window.showSorryPage();
            else console.warn('showSorryPage 未定义');
        },
        finalMessage() {
            hideAllOverlays();
            // 关键：清除 hideAllOverlays 设置的 display:none，否则 .show 类无法让它可见
            const fm = document.getElementById('finalMessage');
            if (fm) {
                fm.style.display = '';
                fm.style.opacity = '';
            }
            // 恢复 .final-chars 容器（前一次演示后可能残留 opacity:0 或 translateY）
            const finalChars = document.querySelector('.final-chars');
            if (finalChars) {
                finalChars.style.opacity = '';
                finalChars.style.transform = '';
                finalChars.style.transition = '';
            }
            // 激活结尾动画容器
            const endingAnim = document.getElementById('endingAnimation');
            if (endingAnim) {
                endingAnim.style.display = '';
                endingAnim.classList.add('active');
            }
            if (typeof window.showFinalMessage === 'function') {
                window.showFinalMessage();
            } else if (fm) {
                // 兜底：手动触发
                fm.classList.add('show');
                setTimeout(() => {
                    if (window.ParticleText) {
                        new window.ParticleText().initAllChars();
                    }
                }, 1200);
            }
        },
        replayParticles() {
            // 仅重放粒子效果，不切换页面
            const fm = document.getElementById('finalMessage');
            if (!fm || !fm.classList.contains('show')) {
                // 若 finalMessage 未显示，先显示
                actions.finalMessage();
                return;
            }
            // 清理并重放
            if (window._activeParticleText) {
                try { window._activeParticleText.destroy(); } catch (e) { /* noop */ }
            }
            document.querySelectorAll('.final-char').forEach(c => {
                c.classList.remove('particle-complete');
                c.style.opacity = '0';
            });
            setTimeout(() => {
                if (window.ParticleText) {
                    new window.ParticleText().initAllChars();
                }
            }, 50);
        },
        reload() {
            location.reload();
        },
    };

    // ---------- 构建 UI ----------
    function getPageCount() {
        return document.querySelectorAll('.page[data-page-id]').length;
    }

    function build() {
        const nav = document.createElement('div');
        nav.id = 'devNav';
        const pageCount = getPageCount();

        // 生成故事页按钮网格
        let pageGrid = '';
        for (let i = 1; i <= pageCount; i++) {
            pageGrid += `<button class="dev-nav-btn" data-action="story" data-arg="${i}">${i}</button>`;
        }

        nav.innerHTML = `
            <div class="dev-nav-head" id="devNavHead">
                <span class="dev-nav-title">🎬 DEV NAV</span>
                <button class="dev-nav-toggle" id="devNavToggle">—</button>
            </div>
            <div class="dev-nav-body">
                <div class="dev-nav-section">
                    <div class="dev-nav-section-title">开场</div>
                    <button class="dev-nav-btn" data-action="welcome">欢迎页</button>
                    <button class="dev-nav-btn" data-action="preface">前记</button>
                </div>

                <div class="dev-nav-section">
                    <div class="dev-nav-section-title">故事页 (${pageCount} 页)</div>
                    <div class="dev-nav-grid">${pageGrid}</div>
                    <div style="margin-top:6px;">
                        跳到：<input type="number" min="1" max="${pageCount}" class="dev-nav-input" id="devNavPageInput" placeholder="#">
                        <button class="dev-nav-btn" id="devNavPageGo">GO</button>
                    </div>
                </div>

                <div class="dev-nav-section">
                    <div class="dev-nav-section-title">结尾流程</div>
                    <button class="dev-nav-btn" data-action="regret">后悔页</button>
                    <button class="dev-nav-btn" data-action="anniversary">纪念日</button>
                    <button class="dev-nav-btn" data-action="sorry">对不起</button>
                </div>

                <div class="dev-nav-section">
                    <div class="dev-nav-section-title">方案 B 测试 ⭐</div>
                    <button class="dev-nav-btn primary" data-action="finalMessage">🌸 我想你了</button>
                    <button class="dev-nav-btn" data-action="replayParticles">再放一次</button>
                </div>

                <div class="dev-nav-section">
                    <button class="dev-nav-btn" data-action="reload">↻ 重新加载</button>
                </div>

                <div class="dev-nav-hint">
                    <code>~</code> 切换面板<br>
                    <code>Ctrl+B</code> 重放粒子
                </div>
            </div>
        `;
        document.body.appendChild(nav);

        // 点击委派
        nav.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const action = btn.dataset.action;
            const arg = btn.dataset.arg;
            if (actions[action]) {
                if (arg !== undefined) actions[action](parseInt(arg, 10));
                else actions[action]();
            }
        });

        // 折叠/展开
        const toggleBtn = document.getElementById('devNavToggle');
        const head = document.getElementById('devNavHead');
        function toggleCollapse() {
            nav.classList.toggle('collapsed');
            toggleBtn.textContent = nav.classList.contains('collapsed') ? '+' : '—';
        }
        head.addEventListener('click', (e) => {
            if (e.target === toggleBtn || e.target.closest('[data-action]')) return;
            toggleCollapse();
        });
        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleCollapse();
        });

        // 跳页 input
        const input = document.getElementById('devNavPageInput');
        const goBtn = document.getElementById('devNavPageGo');
        function doJump() {
            const n = parseInt(input.value, 10);
            if (!isNaN(n) && n >= 1 && n <= pageCount) actions.story(n);
        }
        goBtn.addEventListener('click', doJump);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') doJump();
        });

        // 全局快捷键
        document.addEventListener('keydown', (e) => {
            // 避免在输入框内触发
            const tag = (e.target.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea') return;

            if (e.key === '`' || e.key === '~') {
                e.preventDefault();
                nav.style.display = nav.style.display === 'none' ? '' : 'none';
            } else if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
                e.preventDefault();
                actions.replayParticles();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', build);
    } else {
        build();
    }
})();
