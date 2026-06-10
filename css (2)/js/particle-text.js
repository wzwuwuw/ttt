// ==================== 粒子聚合文字效果 · 方案 B：樱花私语 ====================
// 特性：
//   - Canvas 单图层渲染，支持 1000+ 粒子，60fps 流畅
//   - 樱花花瓣粒子：椭圆 + 旋转 + 辉光，粉/白/蜜桃混色
//   - 起始于屏幕底部，贝塞尔弧线螺旋上升聚合到字形
//   - 聚合完成后粒子围绕目标点微抖 + 呼吸，像文字在发光脉动
//   - 结束时粒子向上飘散淡出，原字同步淡入
//   - 采样精度 sampleRate=4，字形清晰饱满
//   - 4 字间隔 400ms 重叠节奏，不拖沓

const PETAL_COLORS = [
    'rgba(255, 182, 193, ALPHA)', // 樱花粉
    'rgba(255, 192, 203, ALPHA)', // 珠光粉
    'rgba(255, 228, 225, ALPHA)', // 淡蜜桃
    'rgba(255, 255, 255, ALPHA)', // 珠白
    'rgba(255, 218, 224, ALPHA)', // 浅粉
];

class ParticleText {
    constructor() {
        this.particles = [];
        this.canvas = null;
        this.ctx = null;
        this.running = false;
        this.rafId = null;
        this.charStats = []; // 每字的粒子计数，用于触发 .particle-complete
        this._sprites = null; // 预渲染的花瓣精灵图，性能关键

        // 清理重复触发时上次遗留的实例
        if (window._activeParticleText && window._activeParticleText !== this) {
            try { window._activeParticleText.destroy(); } catch (e) { /* noop */ }
        }
        window._activeParticleText = this;
    }

    // ---------- 预渲染花瓣精灵（每种颜色一张），避免每帧重复绘制渐变 ----------
    _ensurePetalSprites() {
        if (this._sprites) return;
        const SIZE = 64;
        this._sprites = PETAL_COLORS.map(colorTpl => {
            const c = document.createElement('canvas');
            c.width = SIZE;
            c.height = SIZE;
            const g = c.getContext('2d');
            const cx = SIZE / 2, cy = SIZE / 2;
            const grad = g.createRadialGradient(cx, cy, 0, cx, cy, SIZE / 2);
            grad.addColorStop(0, colorTpl.replace('ALPHA', '1'));
            grad.addColorStop(0.35, colorTpl.replace('ALPHA', '0.9'));
            grad.addColorStop(0.7, colorTpl.replace('ALPHA', '0.35'));
            grad.addColorStop(1, colorTpl.replace('ALPHA', '0'));
            g.fillStyle = grad;
            g.fillRect(0, 0, SIZE, SIZE);
            return c;
        });
    }

    // ---------- 外部入口：对所有 .final-char 启动聚合动画 ----------
    initAllChars() {
        this._ensureCanvas();
        const chars = document.querySelectorAll('.final-char');
        const interval = 400; // 4 字节奏重叠
        chars.forEach((char, i) => {
            this._prepareCharForFadeIn(char);
            this._spawnParticlesForChar(char, i * interval);
        });
        this._startLoop();
    }

    // ---------- Canvas 初始化 ----------
    _ensureCanvas() {
        if (this.canvas) return;
        const canvas = document.createElement('canvas');
        canvas.className = 'particle-text-canvas';
        canvas.style.cssText = [
            'position: fixed',
            'top: 0',
            'left: 0',
            'width: 100vw',
            'height: 100vh',
            'pointer-events: none',
            // z-index 必须 > .ending-animation 的 5000
            'z-index: 9999',
        ].join(';');
        document.body.appendChild(canvas);
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this._resize();
        this._resizeHandler = () => this._resize();
        window.addEventListener('resize', this._resizeHandler);
        this._ensurePetalSprites();
    }

    _resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(dpr, dpr);
    }

    // ---------- 为原字符设置淡入过渡（粒子完成后原字显现） ----------
    _prepareCharForFadeIn(charElement) {
        // 先隐藏原字，等粒子聚合完成后通过 .particle-complete 触发淡入
        charElement.classList.remove('particle-complete');
        charElement.style.opacity = '0';
        charElement.style.transition = 'opacity 0.9s ease';
    }

    // ---------- 采样字符像素，生成粒子目标位置列表 ----------
    _sampleCharPixels(charElement) {
        const rect = charElement.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return [];

        const cs = window.getComputedStyle(charElement);
        const fontSize = parseFloat(cs.fontSize) || 100;
        const fontWeight = cs.fontWeight || '700';
        const fontFamily = cs.fontFamily || 'sans-serif';
        const text = charElement.textContent;

        // 以真实 rect 尺寸作画布，保证采样位置和屏幕像素一一对应
        const W = Math.max(1, Math.ceil(rect.width));
        const H = Math.max(1, Math.ceil(rect.height));
        const temp = document.createElement('canvas');
        temp.width = W;
        temp.height = H;
        const tctx = temp.getContext('2d');
        tctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        tctx.fillStyle = 'white';
        tctx.textAlign = 'center';
        tctx.textBaseline = 'middle';
        tctx.fillText(text, W / 2, H / 2);

        const data = tctx.getImageData(0, 0, W, H).data;
        const positions = [];
        const sampleRate = 3; // 更细密采样，字形更清晰
        for (let y = 0; y < H; y += sampleRate) {
            for (let x = 0; x < W; x += sampleRate) {
                const idx = (y * W + x) * 4;
                if (data[idx + 3] > 128) {
                    positions.push({ x: rect.left + x, y: rect.top + y });
                }
            }
        }

        // 洗牌避免规则感
        for (let i = positions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [positions[i], positions[j]] = [positions[j], positions[i]];
        }

        // 控制最大粒子数量（单字）
        const MAX_PER_CHAR = 420;
        if (positions.length > MAX_PER_CHAR) positions.length = MAX_PER_CHAR;

        return positions;
    }

    // ---------- 为单个字符生成粒子 ----------
    _spawnParticlesForChar(charElement, baseDelay) {
        const positions = this._sampleCharPixels(charElement);
        if (!positions.length) return;

        const statIndex = this.charStats.length;
        this.charStats.push({
            element: charElement,
            total: positions.length,
            settled: 0,
            marked: false,
        });

        const now = performance.now();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        positions.forEach(pos => {
            // 起始：屏幕底部各处（略出视口）
            const startX = Math.random() * vw;
            const startY = vh + 30 + Math.random() * 140;

            // 贝塞尔控制点：让路径弯曲呈螺旋上升
            const controlX = (startX + pos.x) / 2 + (Math.random() - 0.5) * 420;
            const controlY = Math.min(startY, pos.y) - 140 - Math.random() * 280;

            const travelDuration = 1800 + Math.random() * 900;
            const spawnTime = now + baseDelay + Math.random() * 260;

            this.particles.push({
                startX, startY,
                targetX: pos.x, targetY: pos.y,
                controlX, controlY,

                spawnTime,
                travelDuration,
                holdDuration: 5200,
                leaveDuration: 1600,

                // 聚合后的微抖参数（收紧幅度，字形更稳定）
                wobbleAngle: Math.random() * Math.PI * 2,
                wobbleSpeed: 0.0014 + Math.random() * 0.002,
                wobbleRadius: 0.8 + Math.random() * 1.8,
                breathOffset: Math.random() * Math.PI * 2,

                // 离场参数
                leaveVx: (Math.random() - 0.5) * 70,
                leaveVy: -70 - Math.random() * 140,

                // 外观（粒子更大更清晰）
                size: 2.2 + Math.random() * 2.8,
                spriteIndex: Math.floor(Math.random() * PETAL_COLORS.length),
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.12,

                statIndex,
                markedSettled: false,
                done: false,
            });
        });
    }

    // ---------- 主循环 ----------
    _startLoop() {
        if (this.running) return;
        this.running = true;
        const tick = () => {
            if (!this.running) return;
            this._render();
            if (this.particles.length === 0) {
                this.running = false;
                this.rafId = null;
                // 全部结束后延迟清理画布
                setTimeout(() => {
                    if (window._activeParticleText === this) this.destroy();
                }, 800);
                return;
            }
            this.rafId = requestAnimationFrame(tick);
        };
        this.rafId = requestAnimationFrame(tick);
    }

    _render() {
        const ctx = this.ctx;
        const now = performance.now();

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        // 加色合成：粒子叠加区域自然变亮，形成辉光中心
        ctx.globalCompositeOperation = 'lighter';

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            const t = now - p.spawnTime;
            if (t < 0) continue;

            let x, y, alpha, rotation;

            if (t < p.travelDuration) {
                // ===== travel：贝塞尔飞行 =====
                const prog = t / p.travelDuration;
                const e = 1 - Math.pow(1 - prog, 3); // easeOutCubic
                const u = 1 - e;
                x = u * u * p.startX + 2 * u * e * p.controlX + e * e * p.targetX;
                y = u * u * p.startY + 2 * u * e * p.controlY + e * e * p.targetY;
                alpha = Math.min(1, prog * 2.5);
                p.rotation += p.rotationSpeed;
                rotation = p.rotation;
            } else if (t < p.travelDuration + p.holdDuration) {
                // ===== settle：微抖 + 呼吸 =====
                if (!p.markedSettled) {
                    p.markedSettled = true;
                    const stat = this.charStats[p.statIndex];
                    stat.settled++;
                    // 约 70% 粒子到位时让原字淡入
                    if (!stat.marked && stat.settled >= stat.total * 0.7) {
                        stat.marked = true;
                        stat.element.classList.add('particle-complete');
                    }
                }
                const tHold = t - p.travelDuration;
                p.wobbleAngle += p.wobbleSpeed * 16;
                const wx = Math.cos(p.wobbleAngle) * p.wobbleRadius;
                const wy = Math.sin(p.wobbleAngle) * p.wobbleRadius;
                x = p.targetX + wx;
                y = p.targetY + wy;
                // 呼吸透明度（收紧到 0.8-1.0，字形更稳定清楚）
                alpha = 0.8 + 0.2 * Math.sin(p.breathOffset + tHold * 0.003);
                p.rotation += p.rotationSpeed * 0.3;
                rotation = p.rotation;
            } else if (t < p.travelDuration + p.holdDuration + p.leaveDuration) {
                // ===== leave：向上飘散 + 淡出 =====
                const tLeave = (t - p.travelDuration - p.holdDuration) / p.leaveDuration;
                x = p.targetX + p.leaveVx * tLeave;
                y = p.targetY + p.leaveVy * tLeave;
                alpha = (1 - tLeave) * 0.9;
                p.rotation += p.rotationSpeed * 0.6;
                rotation = p.rotation;
            } else {
                p.done = true;
            }

            if (!p.done && alpha > 0.02) {
                this._drawPetal(x, y, p.size, rotation, p.spriteIndex, alpha);
            }
        }

        // 恢复默认合成模式
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;

        // 清理完成的粒子
        this.particles = this.particles.filter(p => !p.done);
    }

    // ---------- 绘制单片花瓣（预渲染精灵 + drawImage，比 shadowBlur 快 5~10 倍） ----------
    _drawPetal(x, y, size, rotation, spriteIndex, alpha) {
        const sprite = this._sprites[spriteIndex];
        if (!sprite) return;
        const ctx = this.ctx;
        ctx.globalAlpha = alpha;
        // 椭圆感：横短纵长
        const halfW = size * 1.1;
        const halfH = size * 1.9;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.drawImage(sprite, -halfW, -halfH, halfW * 2, halfH * 2);
        ctx.restore();
    }

    // ---------- 清理 ----------
    destroy() {
        this.running = false;
        if (this.rafId) cancelAnimationFrame(this.rafId);
        this.rafId = null;
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.charStats = [];
        if (this._resizeHandler) {
            window.removeEventListener('resize', this._resizeHandler);
            this._resizeHandler = null;
        }
        if (window._activeParticleText === this) {
            window._activeParticleText = null;
        }
    }
}

// 导出供使用
window.ParticleText = ParticleText;
