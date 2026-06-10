// ==================== 温馨提示管理 ====================

function initTips() {
    const tipsBubble = document.getElementById('tipsBubble');
    const tipsClose = document.getElementById('tipsClose');
    
    if (!tipsBubble || !tipsClose) return;

    // 检查是否已经显示过提示
    const hasSeenTips = localStorage.getItem('hasSeenTips');
    
    if (hasSeenTips) {
        // 如果已经看过，直接隐藏
        tipsBubble.style.display = 'none';
        return;
    }

    // 6秒后自动淡出提示
    const autoHideTimer = setTimeout(() => {
        hideTips();
    }, 6000);

    // 点击关闭按钮
    tipsClose.addEventListener('click', () => {
        clearTimeout(autoHideTimer);
        hideTips();
    });

    // 隐藏提示
    function hideTips() {
        tipsBubble.classList.add('hidden');
        
        // 保存到localStorage，下次不再显示
        localStorage.setItem('hasSeenTips', 'true');
        
        // 动画结束后移除元素
        setTimeout(() => {
            tipsBubble.style.display = 'none';
        }, 300);
        
        console.log('温馨提示已关闭');
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟1秒显示提示，让用户先看到页面
    setTimeout(() => {
        initTips();
    }, 1000);
});

// 提供重置功能（开发用）
window.resetTips = function() {
    localStorage.removeItem('hasSeenTips');
    console.log('提示已重置，刷新页面将再次显示');
};
