// ==================== 樱花飘落光标效果 ====================
document.addEventListener('DOMContentLoaded', () => {
    const isCoarsePointer = window.matchMedia &&
        window.matchMedia('(pointer: coarse)').matches;
    const shouldReduceMotion = window.APP_CONFIG && window.APP_CONFIG.reduceMotion;

    if (isCoarsePointer || shouldReduceMotion) return;

    // 隐藏默认光标
    document.body.style.cursor = 'none';
    
    // 创建樱花光标
    const sakuraCursor = document.createElement('div');
    sakuraCursor.className = 'sakura-cursor';
    document.body.appendChild(sakuraCursor);
    
    // 花瓣数组
    const petals = [];
    let lastPetalTime = 0;
    const petalInterval = 150; // 每150ms创建一个花瓣（降低频率）
    
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    
    // 监听鼠标移动
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // 创建飘落的樱花花瓣（降低频率）
        const now = Date.now();
        if (now - lastPetalTime > 150) {
            createPetal(mouseX, mouseY);
            lastPetalTime = now;
        }
    });
    
    // 监听鼠标点击 - 樱花雨效果
    document.addEventListener('click', (e) => {
        createSakuraRain(e.clientX, e.clientY);
    });
    
    // 监听鼠标离开
    document.addEventListener('mouseleave', () => {
        sakuraCursor.style.opacity = '0';
    });
    
    document.addEventListener('mouseenter', () => {
        sakuraCursor.style.opacity = '1';
    });
    
    // 创建飘落的樱花花瓣
    function createPetal(x, y) {
        // 限制最大花瓣数量
        if (petals.length >= 15) {
            const oldPetal = petals.shift();
            oldPetal.remove();
        }
        
        const petal = document.createElement('div');
        petal.className = 'sakura-petal';
        petal.style.left = x + 'px';
        petal.style.top = y + 'px';
        
        // 随机旋转角度
        const randomRotation = Math.random() * 360;
        petal.style.setProperty('--rotation', randomRotation + 'deg');
        
        // 随机水平偏移
        const randomDrift = (Math.random() - 0.5) * 100;
        petal.style.setProperty('--drift', randomDrift + 'px');
        
        // 使用 transform 而不是 left/top 来提高性能
        petal.style.transform = 'translate(-50%, -50%)';
        petal.style.willChange = 'transform, opacity';
        
        document.body.appendChild(petal);
        petals.push(petal);
        
        // 2秒后自动移除（从3秒改为2秒）
        setTimeout(() => {
            petal.remove();
            const index = petals.indexOf(petal);
            if (index > -1) petals.splice(index, 1);
        }, 2000);
    }
    
    // 创建樱花雨效果（点击时）
    function createSakuraRain(x, y) {
        const rainCount = 8; // 从12减少到8
        for (let i = 0; i < rainCount; i++) {
            setTimeout(() => {
                const petal = document.createElement('div');
                petal.className = 'sakura-petal burst';
                
                // 随机散开位置
                const offsetX = (Math.random() - 0.5) * 60;
                const offsetY = (Math.random() - 0.5) * 60;
                
                petal.style.left = (x + offsetX) + 'px';
                petal.style.top = (y + offsetY) + 'px';
                
                // 随机旋转
                const randomRotation = Math.random() * 360;
                petal.style.setProperty('--rotation', randomRotation + 'deg');
                
                // 随机水平偏移
                const randomDrift = (Math.random() - 0.5) * 150;
                petal.style.setProperty('--drift', randomDrift + 'px');
                
                petal.style.willChange = 'transform, opacity';
                
                document.body.appendChild(petal);
                
                // 2秒后移除（从3秒改为2秒）
                setTimeout(() => {
                    petal.remove();
                }, 2000);
            }, i * 60); // 从50ms改为60ms
        }
    }
    
    // 平滑跟随动画（用 CSS 变量 + translate3d，避免每帧回流）
    function animate() {
        cursorX += (mouseX - cursorX) * 0.18;
        cursorY += (mouseY - cursorY) * 0.18;

        sakuraCursor.style.setProperty('--cursor-x', cursorX + 'px');
        sakuraCursor.style.setProperty('--cursor-y', cursorY + 'px');

        requestAnimationFrame(animate);
    }
    
    animate();
    
    // 为可点击元素添加悬停效果
    // 使用事件委托处理 hover，减少大量监听器
    const hoverSelector = 'button, a, .nav-btn, .page-dot, .image-wrapper, video, .love-media-item';
    document.addEventListener('mouseover', (e) => {
        if ((e.target.closest && e.target.closest(hoverSelector))) {
            sakuraCursor.classList.add('hover');
        }
    });
    document.addEventListener('mouseout', (e) => {
        if ((e.target.closest && e.target.closest(hoverSelector))) {
            sakuraCursor.classList.remove('hover');
        }
    });
});
