// ==================== 曲别针挂墙效果 ====================

// 使用WeakMap存储已处理的元素，避免重复处理
const processedWrappers = new WeakMap();

function initPinEffect() {
    // 获取所有图片容器（包括隐藏页面中的）
    const imageWrappers = document.querySelectorAll('.image-wrapper');
    
    imageWrappers.forEach((wrapper, index) => {
        // 检查是否已经处理过这个元素
        if (processedWrappers.has(wrapper)) {
            return;
        }
        
        // 检查是否已经有旋转类，避免重复添加
        const hasRotateClass = Array.from(wrapper.classList).some(cls => cls.startsWith('pin-rotate-'));
        
        if (!hasRotateClass) {
            // 随机选择一个旋转类（1-6）
            const randomRotate = Math.floor(Math.random() * 6) + 1;
            
            // 立即添加旋转类，不使用requestAnimationFrame避免延迟导致的跳动
            wrapper.classList.add(`pin-rotate-${randomRotate}`);
            
            // 随机调整曲别针位置（左右偏移）
            const randomOffset = (Math.random() - 0.5) * 20; // -10px 到 10px
            wrapper.style.setProperty('--pin-offset', `${randomOffset}px`);
            
            // 标记为已处理
            processedWrappers.set(wrapper, true);
        }
    });
    
    console.log('曲别针效果已应用到', imageWrappers.length, '个图片');
}

// 使用多种策略确保尽早执行
// 策略1: 如果DOM还在解析，使用DOMContentLoaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPinEffect);
} 
// 策略2: 如果DOM已经解析完成但还在加载资源，立即执行
else if (document.readyState === 'interactive') {
    initPinEffect();
} 
// 策略3: 如果页面已经完全加载，立即执行
else {
    initPinEffect();
}

// 策略4: 使用MutationObserver监听新添加的image-wrapper
const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1) { // 元素节点
                // 检查节点本身
                if (node.classList && node.classList.contains('image-wrapper')) {
                    initPinEffect();
                }
                // 检查子节点
                if (node.querySelectorAll) {
                    const wrappers = node.querySelectorAll('.image-wrapper');
                    if (wrappers.length > 0) {
                        initPinEffect();
                    }
                }
            }
        });
    });
});

// 开始观察
if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
} else {
    document.addEventListener('DOMContentLoaded', () => {
        observer.observe(document.body, { childList: true, subtree: true });
    });
}

// 导出函数供其他模块使用
window.initPinEffect = initPinEffect;
