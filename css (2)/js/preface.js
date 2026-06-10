// ==================== 欢迎页面和前记页面控制 ====================
document.addEventListener('DOMContentLoaded', () => {
    const welcomePage = document.getElementById('welcomePage');
    const welcomeBtn = document.getElementById('welcomeBtn');
    const preface = document.getElementById('preface');
    const enterBtn = document.getElementById('enterBtn');
    const mainContainer = document.getElementById('mainContainer');

    console.log('页面已加载');
    console.log('welcomePage:', welcomePage);
    console.log('preface:', preface);
    console.log('enterBtn:', enterBtn);
    console.log('mainContainer:', mainContainer);

    // 欢迎页面的"点我"按钮
    if (welcomeBtn) {
        welcomeBtn.addEventListener('click', () => {
            console.log('点击了欢迎按钮');
            console.log('preface元素:', preface);
            console.log('preface当前display:', window.getComputedStyle(preface).display);
            
            // 淡出欢迎页面
            welcomePage.classList.add('fade-out');
            
            // 显示前记页面
            preface.style.display = 'flex';
            preface.style.opacity = '0';
            preface.style.animation = 'none';
            preface.style.visibility = 'visible';
            
            console.log('设置后的display:', preface.style.display);
            console.log('设置后的opacity:', preface.style.opacity);
            
            // 强制重绘
            void preface.offsetWidth;
            
            // 延迟一下再淡入
            setTimeout(() => {
                preface.style.transition = 'opacity 1s ease';
                preface.style.opacity = '1';
                console.log('开始淡入，opacity设置为1');
            }, 100);
            
            // 1秒后完全移除欢迎页面
            setTimeout(() => {
                welcomePage.style.display = 'none';
            }, 1000);
        });
    } else {
        console.error('找不到欢迎按钮');
    }

    if (!enterBtn) {
        console.error('找不到进入按钮');
        return;
    }

    // 点击进入按钮
    enterBtn.addEventListener('click', () => {
        console.log('点击了进入按钮');
        
        // 淡出前记页面
        preface.classList.add('fade-out');
        
        // 提前显示主容器，设置初始透明度
        mainContainer.style.display = 'block';
        mainContainer.style.opacity = '0';
        
        // 1.5秒后完全移除前记页面并淡入主内容
        setTimeout(() => {
            preface.style.display = 'none';
            
            // 淡入主页面
            setTimeout(() => {
                mainContainer.style.opacity = '1';
                
                // 确保第一页显示
                const firstPage = document.querySelector('.page[data-page-id="1"]');
                if (firstPage) {
                    firstPage.classList.add('active');
                    console.log('激活第一页');
                }
                
                // 初始化打字机效果
                if (window.typewriterEffect && window.typewriterEffect.init) {
                    window.typewriterEffect.init();
                }
                
                // 显示第一页的打字机效果
                if (window.typewriterEffect && window.typewriterEffect.show && firstPage) {
                    setTimeout(() => {
                        window.typewriterEffect.show(firstPage, 80);
                    }, 600);
                }
                
                console.log('进入主页面');
            }, 50);
        }, 1500);
    });
});
