// ==================== 纪念日功能 ====================

// 纪念日配置
const ANNIVERSARY_DATE = { month: 4, day: 15 }; // 4月15日

// 计算从纪念日到现在的天数
function calculateDaysSince(year, month, day) {
    const anniversaryDate = new Date(year, month - 1, day);
    const today = new Date();
    const diffTime = today - anniversaryDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// 计算年数
function calculateYearsSince(startYear) {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();
    
    let years = currentYear - startYear;
    
    // 如果今年的纪念日还没到，年数减1
    if (currentMonth < ANNIVERSARY_DATE.month || 
        (currentMonth === ANNIVERSARY_DATE.month && currentDay < ANNIVERSARY_DATE.day)) {
        years--;
    }
    
    return years;
}

// 检查是否是纪念日相关的页面
function checkAnniversaryPage(pageElement) {
    const dateElement = pageElement.querySelector('.page-date');
    if (!dateElement) return false;
    
    const dateText = dateElement.textContent;
    
    // 检查是否包含4月15日
    const isAnniversary = dateText.includes('04月15日') || 
                         dateText.includes('4月15日') ||
                         dateText.includes('4.15');
    
    return isAnniversary;
}

// 标记特殊日期页面
function markSpecialPages() {
    const pages = document.querySelectorAll('.page');
    
    pages.forEach(page => {
        if (checkAnniversaryPage(page)) {
            page.classList.add('special-date');
            console.log('找到纪念日页面:', page.querySelector('.page-date').textContent);
        }
    });
}

// 显示纪念日徽章
function showAnniversaryBadge(pageElement) {
    const badge = document.getElementById('anniversaryBadge');
    const badgeText = document.getElementById('anniversaryText');
    
    if (!badge || !badgeText) return;
    
    if (checkAnniversaryPage(pageElement)) {
        // 计算在一起的年数
        const years = calculateYearsSince(2022);
        const days = calculateDaysSince(2022, 4, 15);
        
        let message = '';
        if (years === 0) {
            message = '在一起的第一天 ❤️';
        } else if (years === 1) {
            message = `在一起 1 周年 🎉`;
        } else {
            message = `在一起 ${years} 周年 🎉`;
        }
        
        badgeText.textContent = message;
        badge.style.display = 'flex';
        
        // 添加进入动画
        badge.style.animation = 'none';
        setTimeout(() => {
            badge.style.animation = 'anniversaryPulse 2s ease-in-out infinite';
        }, 10);
    } else {
        badge.style.display = 'none';
    }
}

// 隐藏纪念日徽章
function hideAnniversaryBadge() {
    const badge = document.getElementById('anniversaryBadge');
    if (badge) {
        badge.style.display = 'none';
    }
}

// 初始化纪念日功能
function initAnniversary() {
    console.log('初始化纪念日功能...');
    
    // 标记所有特殊日期页面
    markSpecialPages();
    
    // 检查当前激活的页面
    const activePage = document.querySelector('.page.active');
    if (activePage) {
        showAnniversaryBadge(activePage);
    }
}

// 导出函数供其他模块使用
window.anniversarySystem = {
    init: initAnniversary,
    show: showAnniversaryBadge,
    hide: hideAnniversaryBadge,
    check: checkAnniversaryPage
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保主容器已显示
    setTimeout(() => {
        initAnniversary();
    }, 500);
});
