// ==================== 樱花飘落效果 ====================
class SakuraSystem {
    constructor() {
        this.canvas = document.getElementById('particlesCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.sakuras = [];
        this.sakuraCount = window.matchMedia && window.matchMedia('(max-width: 768px)').matches ? 12 : 22;
        this.animationId = null;
        this.init();
    }

    init() {
        if (!this.ctx) return;
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.createSakuras();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createSakuras() {
        for (let i = 0; i < this.sakuraCount; i++) {
            this.sakuras.push(this.createSakura());
        }
    }

    createSakura() {
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height - this.canvas.height,
            size: Math.random() * 8 + 5,
            speedX: Math.random() * 1 - 0.5,
            speedY: Math.random() * 1 + 0.5,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 2 - 1,
            opacity: Math.random() * 0.6 + 0.4,
            swingSpeed: Math.random() * 0.02 + 0.01,
            swingDistance: Math.random() * 50 + 30
        };
    }

    drawSakura(sakura) {
        this.ctx.save();
        this.ctx.translate(sakura.x, sakura.y);
        this.ctx.rotate((sakura.rotation * Math.PI) / 180);
        this.ctx.globalAlpha = sakura.opacity;

        // 樱花花瓣颜色（粉色渐变）
        const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, sakura.size);
        gradient.addColorStop(0, '#FFB7D5');
        gradient.addColorStop(0.5, '#FFC0E0');
        gradient.addColorStop(1, '#FFD4E8');

        // 绘制5片花瓣
        for (let i = 0; i < 5; i++) {
            this.ctx.save();
            this.ctx.rotate((i * 72 * Math.PI) / 180);

            // 花瓣形状
            this.ctx.beginPath();
            this.ctx.moveTo(0, 0);
            this.ctx.quadraticCurveTo(
                sakura.size * 0.5,
                -sakura.size * 0.3,
                sakura.size * 0.8,
                -sakura.size * 0.1
            );
            this.ctx.quadraticCurveTo(
                sakura.size * 0.9,
                sakura.size * 0.2,
                sakura.size * 0.5,
                sakura.size * 0.4
            );
            this.ctx.quadraticCurveTo(
                sakura.size * 0.2,
                sakura.size * 0.3,
                0,
                0
            );
            this.ctx.fillStyle = gradient;
            this.ctx.fill();

            // 花瓣边缘高光
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();

            this.ctx.restore();
        }

        // 花心
        this.ctx.beginPath();
        this.ctx.arc(0, 0, sakura.size * 0.2, 0, Math.PI * 2);
        this.ctx.fillStyle = '#FFE5F0';
        this.ctx.fill();

        this.ctx.restore();
    }

    animate() {
        // 清除画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const time = Date.now() * 0.001; // 转换为秒

        this.sakuras.forEach((sakura) => {
            // 更新旋转
            sakura.rotation += sakura.rotationSpeed;

            // 摆动效果
            const swing = Math.sin(time * sakura.swingSpeed) * sakura.swingDistance;

            // 更新位置
            sakura.x += sakura.speedX + swing * 0.01;
            sakura.y += sakura.speedY;

            // 边界检测 - 重置到顶部
            if (sakura.y > this.canvas.height + 20) {
                Object.assign(sakura, this.createSakura());
                sakura.y = -20;
                sakura.x = Math.random() * this.canvas.width;
            }

            // 左右边界
            if (sakura.x > this.canvas.width + 20) {
                sakura.x = -20;
            } else if (sakura.x < -20) {
                sakura.x = this.canvas.width + 20;
            }

            // 绘制樱花
            this.drawSakura(sakura);
        });

        // 持续动画循环
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    stop() {
        if (!this.ctx || !this.canvas) return;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        if (sakuraSystemInstance === this) {
            sakuraSystemInstance = null;
        }
        if (window.sakuraSystemInstance === this) {
            window.sakuraSystemInstance = null;
        }
    }
}

// 全局变量存储樱花系统实例
let sakuraSystemInstance = null;
window.sakuraSystemInstance = sakuraSystemInstance;

// 初始化樱花系统
document.addEventListener('DOMContentLoaded', () => {
    console.log('樱花系统准备初始化...');

    if (window.APP_CONFIG && window.APP_CONFIG.reduceMotion) {
        console.log('已根据系统设置关闭樱花动画');
        return;
    }

    // 等待主容器显示后再启动樱花效果
    const checkContainer = setInterval(() => {
        const mainContainer = document.getElementById('mainContainer');
        if (mainContainer && mainContainer.style.display !== 'none') {
            console.log('主容器已显示，启动樱花效果');
            if (!sakuraSystemInstance) {
                sakuraSystemInstance = new SakuraSystem();
                window.sakuraSystemInstance = sakuraSystemInstance;
                console.log('樱花系统已启动，共', sakuraSystemInstance.sakuraCount, '朵樱花');
            }
            clearInterval(checkContainer);
        }
    }, 100);
});
