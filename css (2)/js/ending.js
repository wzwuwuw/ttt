// ==================== 结尾动画功能 ====================

// 改进的防重叠函数：根据文字数量动态调整
function checkOverlapEnhanced(randomX, randomY, textWidth, textHeight, usedPositions, totalTexts, centerProtection = true) {
    // 根据文字总数动态调整安全距离
    // 文字越多，安全距离越小，但不能太小
    const baseSafetyMargin = Math.max(2, 5 - totalTexts * 0.05);

    // 检查是否与中间标题重叠（可选）
    if (centerProtection) {
        const distanceFromCenter = Math.sqrt(randomX * randomX + randomY * randomY);
        const centerRadius = Math.max(12, 20 - totalTexts * 0.2); // 根据文字数量调整中心保护区域
        if (distanceFromCenter < centerRadius) {
            return true;
        }
    }

    // 检查是否与已有文字重叠（改进的矩形碰撞检测）
    const overlapWithOthers = usedPositions.some(pos => {
        const dx = Math.abs(pos.x - randomX);
        const dy = Math.abs(pos.y - randomY);

        // 计算最小安全距离（考虑文字实际尺寸）
        const minDistanceX = (pos.width + textWidth) / window.innerWidth * 100 / 2 + baseSafetyMargin;
        const minDistanceY = (pos.height + textHeight) / window.innerHeight * 100 / 2 + baseSafetyMargin;

        return dx < minDistanceX && dy < minDistanceY;
    });

    return overlapWithOthers;
}

// 旧版本兼容（保留原函数名）
function checkOverlap(randomX, randomY, textWidth, textHeight, usedPositions) {
    return checkOverlapEnhanced(randomX, randomY, textWidth, textHeight, usedPositions, 20, true);
}

// 智能位置生成器：使用网格系统避免重叠
function generateSmartPosition(textWidth, textHeight, usedPositions, totalTexts, centerProtection = true) {
    const maxAttempts = 100;
    let attempts = 0;

    // 根据文字数量动态调整分布范围
    // 文字越多，分布范围越大
    const baseRange = 30;
    const rangeMultiplier = Math.min(2.5, 1 + totalTexts * 0.03);
    const distributionRange = baseRange * rangeMultiplier;

    while (attempts < maxAttempts) {
        let randomX, randomY;

        // 前几次尝试使用更大的范围
        if (attempts < 30) {
            randomX = (Math.random() - 0.5) * distributionRange;
            randomY = (Math.random() - 0.5) * distributionRange;
        } else if (attempts < 60) {
            // 中期尝试：使用更激进的分布
            randomX = (Math.random() - 0.5) * distributionRange * 1.3;
            randomY = (Math.random() - 0.5) * distributionRange * 1.3;
        } else {
            // 后期尝试：允许更远的位置
            randomX = (Math.random() - 0.5) * distributionRange * 1.6;
            randomY = (Math.random() - 0.5) * distributionRange * 1.6;
        }

        const hasOverlap = checkOverlapEnhanced(
            randomX, randomY,
            textWidth, textHeight,
            usedPositions,
            totalTexts,
            centerProtection && attempts < 50 // 后期尝试可以放宽中心保护
        );

        if (!hasOverlap) {
            return { x: randomX, y: randomY, attempts };
        }

        attempts++;
    }

    // 如果所有尝试都失败，返回一个随机位置（最后的保底方案）
    console.warn('无法找到不重叠的位置，使用随机位置');
    return {
        x: (Math.random() - 0.5) * distributionRange * 2,
        y: (Math.random() - 0.5) * distributionRange * 2,
        attempts
    };
}

// 四个纪念日的数据（对应页面ID）
const anniversaryData = [
    {
        pageId: 7,  // 2022.4.15
        char: '我'
    },
    {
        type: 'together', // 特殊页面：我想和你一起
        char: null
    },
    {
        pageId: 21, // 2023.4.15
        char: '想'
    },
    {
        type: 'likeAll', // 特殊页面：喜欢你的全部
        char: null
    },
    {
        pageId: 45, // 2024.4.15
        char: '你'
    },
    {
        type: 'alwaysWithYou', // 特殊页面：我会一直陪着你
        char: null
    },
    {
        pageId: 73, // 2025.4.15
        char: '了'
    },
    {
        type: 'sorry', // 特殊页面：对不起
        char: null
    }
];

let currentAnniversaryIndex = 0;

// 启动结尾动画
function startEndingAnimation() {
    const endingAnimation = document.getElementById('endingAnimation');
    const navigation = document.querySelector('.navigation');
    const pageSelector = document.getElementById('pageSelector');
    const fullscreenBtn = document.querySelector('.fullscreen-btn');
    const soundBtn = document.querySelector('.sound-btn');

    // 隐藏导航元素
    if (navigation) navigation.style.display = 'none';
    if (pageSelector) pageSelector.style.display = 'none';
    if (fullscreenBtn) fullscreenBtn.style.display = 'none';
    if (soundBtn) soundBtn.style.display = 'none';

    // 显示结尾动画容器
    endingAnimation.classList.add('active');

    // 先显示后悔页面
    showRegretPage();
}

// 显示单个纪念日页面
function showAnniversary(index) {
    if (index >= anniversaryData.length) {
        // 所有纪念日都显示完毕，显示最终消息
        showFinalMessage();
        return;
    }

    const data = anniversaryData[index];

    // 检查是否是特殊页面
    if (data.type === 'together') {
        showTogetherPage();
        return;
    }

    if (data.type === 'likeAll') {
        showLikeAllPage();
        return;
    }

    if (data.type === 'alwaysWithYou') {
        showAlwaysWithYouPage();
        return;
    }

    if (data.type === 'sorry') {
        showSorryPage();
        return;
    }

    const endingPage = document.getElementById('endingPage');

    // 确保 endingPage 可见
    endingPage.style.display = 'flex';
    endingPage.classList.remove('hide');
    endingPage.classList.add('show');

    // 获取原始页面
    const originalPage = document.querySelector(`.page[data-page-id="${data.pageId}"]`);
    if (!originalPage) {
        console.error(`找不到页面 ${data.pageId}`);
        return;
    }

    // 克隆原始页面的内容
    const pageClone = originalPage.cloneNode(true);

    // 移除克隆页面的类，添加ending-page-content类
    pageClone.className = 'ending-page-content';

    // 清空endingPage并添加克隆的内容
    endingPage.innerHTML = '';
    endingPage.appendChild(pageClone);

    // 显示所有文字（移除打字机效果的隐藏）
    const textContent = pageClone.querySelector('.text-content');
    if (textContent) {
        const paragraphs = textContent.querySelectorAll('p');
        paragraphs.forEach(p => {
            // 移除打字机效果的span包裹，直接显示文字
            const spans = p.querySelectorAll('span');
            if (spans.length > 0) {
                // 如果有span，提取文字内容
                let fullText = '';
                spans.forEach(span => {
                    fullText += span.textContent;
                });
                p.innerHTML = fullText;
            }
            // 确保文字可见
            p.style.opacity = '1';
        });
    }

    // 显示页面
    endingPage.classList.add('show');
    endingPage.classList.remove('hide');

    // 如果有视频，自动播放
    const videos = endingPage.querySelectorAll('video');
    videos.forEach(video => {
        video.muted = true;
        video.play().catch(err => console.log('视频播放失败:', err));
    });

    // 3秒后开始提取文字
    setTimeout(() => {
        extractCharacter(data.char, pageClone);
    }, 3000);
}

// 提取文字动画
function extractCharacter(char, pageClone) {
    const endingPage = document.getElementById('endingPage');

    // 获取文本内容
    const textContent = pageClone.querySelector('.text-content p');
    if (!textContent) {
        console.error('找不到文本内容');
        // 如果没有文本，直接进入下一页
        setTimeout(() => {
            currentAnniversaryIndex++;
            showAnniversary(currentAnniversaryIndex);
        }, 2000);
        return;
    }

    // 将文本的第一个字用span包裹，以便单独控制
    const originalText = textContent.textContent;
    const firstChar = originalText.charAt(0);
    const restText = originalText.substring(1);

    // 创建第一个字的span（使用绝对定位，不占据空间）
    const firstCharSpan = document.createElement('span');
    firstCharSpan.className = 'first-char-placeholder';
    firstCharSpan.textContent = firstChar;
    firstCharSpan.style.position = 'absolute';
    firstCharSpan.style.opacity = '1';
    firstCharSpan.style.visibility = 'visible';

    // 重新设置文本内容（后面的文字从第二个字开始）
    textContent.innerHTML = '';
    textContent.style.position = 'relative';
    textContent.appendChild(firstCharSpan);
    textContent.appendChild(document.createTextNode(restText));

    // 定义extractedChar变量在外部作用域
    let extractedChar = null;

    // 获取span的精确位置（在DOM更新后）
    setTimeout(() => {
        const spanRect = firstCharSpan.getBoundingClientRect();
        const exactX = spanRect.left;
        const exactY = spanRect.top;

        // 创建提取文字元素（固定定位，从原位置开始）
        extractedChar = document.createElement('div');
        extractedChar.className = 'extracted-char';
        extractedChar.textContent = char;
        extractedChar.style.left = exactX + 'px';
        extractedChar.style.top = exactY + 'px';

        // 添加到页面
        endingPage.appendChild(extractedChar);

        // 开始提取动画
        setTimeout(() => {
            // 让占位符完全消失（不占空间）
            firstCharSpan.style.opacity = '0';
            firstCharSpan.style.visibility = 'hidden';
            firstCharSpan.style.width = '0';
            firstCharSpan.style.display = 'inline-block';
            firstCharSpan.style.overflow = 'hidden';
            firstCharSpan.style.transition = 'all 0.5s ease';

            // 开始提取文字的飞出动画
            extractedChar.classList.add('extracting');

            // 0.5秒后完全移除占位符
            setTimeout(() => {
                firstCharSpan.style.display = 'none';
            }, 500);
        }, 100);
    }, 50);

    // 3秒后（提取动画完成）隐藏当前页面
    setTimeout(() => {
        endingPage.classList.remove('show');
        endingPage.classList.add('hide');

        // 1.2秒后显示下一个纪念日
        setTimeout(() => {
            // 移除提取的文字
            if (extractedChar && extractedChar.parentNode) {
                extractedChar.parentNode.removeChild(extractedChar);
            }

            currentAnniversaryIndex++;
            showAnniversary(currentAnniversaryIndex);
        }, 1200);
    }, 3000);
}

// 显示"我想和你一起"页面
function showTogetherPage() {
    const togetherPage = document.getElementById('togetherPage');
    const endingPage = document.getElementById('endingPage');

    if (!togetherPage) {
        console.error('找不到 togetherPage 元素');
        // 如果找不到元素，直接跳到下一页
        currentAnniversaryIndex++;
        showAnniversary(currentAnniversaryIndex);
        return;
    }

    // 隐藏结尾页面
    endingPage.classList.remove('show');
    endingPage.classList.add('hide');

    setTimeout(() => {
        endingPage.style.display = 'none';

        // 显示"一起"页面
        togetherPage.style.display = 'flex';

        setTimeout(() => {
            togetherPage.classList.add('show');
            startTogetherAnimation();
        }, 100);
    }, 1000);
}

// "我想和你一起"动画
function startTogetherAnimation() {
    const firstText = '我想和你一起...';
    const otherTexts = [
        '一起穿同款衣服',
        '一起养宠物',
        '一起摘水果',
        '一起八卦',
        '一起看夜景',
        '一起散步',
        '一起看书',
        '一起分享趣事',
        '一起听歌',
        '一起看电影',
        '一起看烟花',
        '一起看雪',
        '一起发呆',
        '一起织围巾',
        '一起过生日',
        '一起打游戏',
        '一起吃饭',
        '一起过年',
        '一起挑礼物',
        '一起逛街',
        '一起拍照',
        '一起做甜品',
        '一起买花',
        '一起吹风',
        '一起做饭',
        '一起旅行',
        '一起看日出',
        '一起数星星',
        '一起喝奶茶',
        '一起堆雪人',
        '一起放风筝',
        '一起看海',
        '一起赏花',
        '一起变老'
    ];

    const container = document.getElementById('togetherTexts');

    // 先显示第一句话（打字机效果）
    const firstP = document.createElement('p');
    firstP.className = 'together-text first';
    firstP.style.position = 'relative';
    firstP.style.left = '0';
    firstP.style.top = '0';
    firstP.style.transform = 'none';
    container.appendChild(firstP);

    // 打字机效果
    let charIndex = 0;
    const typeInterval = setInterval(() => {
        if (charIndex < firstText.length) {
            firstP.textContent += firstText[charIndex];
            charIndex++;
        } else {
            clearInterval(typeInterval);
            firstP.classList.add('show');

            // 第一句话显示完成后，等待1秒再显示其他文字
            setTimeout(() => {
                showOtherTexts();
            }, 1000);
        }
    }, 150);

    function showOtherTexts() {
        let delay = 0;
        const usedPositions = []; // 记录已使用的位置（包含宽高信息）
        const totalTexts = otherTexts.length;

        // 先记录中间第一句话的位置，避免其他文字与它重叠
        const firstTextRect = firstP.getBoundingClientRect();
        usedPositions.push({
            x: 0, // 中心位置
            y: 0,
            width: firstTextRect.width,
            height: firstTextRect.height
        });

        otherTexts.forEach((text, index) => {
            setTimeout(() => {
                const p = document.createElement('p');
                p.className = 'together-text';
                p.textContent = text;

                // 先临时添加到DOM以获取尺寸
                p.style.position = 'absolute';
                p.style.visibility = 'hidden';
                container.appendChild(p);

                // 获取文字实际尺寸
                const textWidth = p.offsetWidth;
                const textHeight = p.offsetHeight;

                // 使用智能位置生成器
                const position = generateSmartPosition(textWidth, textHeight, usedPositions, totalTexts, true);
                const randomX = position.x;
                const randomY = position.y;
                const randomRotate = (Math.random() - 0.5) * 30; // -15度 到 15度

                // 记录位置和尺寸
                usedPositions.push({
                    x: randomX,
                    y: randomY,
                    width: textWidth,
                    height: textHeight
                });

                p.style.left = `${50 + randomX}%`;
                p.style.top = `${50 + randomY}%`;
                p.style.transform = `translate(-50%, -50%) rotate(${randomRotate}deg)`;
                p.style.visibility = 'visible';

                // 添加显示动画
                setTimeout(() => {
                    p.classList.add('show');
                }, 50);
            }, delay);

            delay += 400;
        });

        // 所有文字显示完后，跳转到下一页
        const totalTime = firstText.length * 150 + 1000 + delay + 1500;
        setTimeout(() => {
            const togetherPage = document.getElementById('togetherPage');
            togetherPage.classList.add('fade-out');

            setTimeout(() => {
                togetherPage.style.display = 'none';
                currentAnniversaryIndex++;
                showAnniversary(currentAnniversaryIndex);
            }, 1000);
        }, delay + 1500);
    }
}

// 显示"喜欢你的全部"页面
function showLikeAllPage() {
    const likeAllPage = document.getElementById('likeAllPage');
    const endingPage = document.getElementById('endingPage');

    if (!likeAllPage) {
        console.error('找不到 likeAllPage 元素');
        // 如果找不到元素，直接跳到下一页
        currentAnniversaryIndex++;
        showAnniversary(currentAnniversaryIndex);
        return;
    }

    // 隐藏结尾页面
    endingPage.classList.remove('show');
    endingPage.classList.add('hide');

    setTimeout(() => {
        endingPage.style.display = 'none';

        // 显示"喜欢你的全部"页面
        likeAllPage.style.display = 'flex';

        setTimeout(() => {
            likeAllPage.classList.add('show');
            startLikeAllAnimation();
        }, 100);
    }, 1000);
}

// "喜欢你的全部"动画
function startLikeAllAnimation() {
    const titleText = '我会喜欢你的全部';
    const likeAllTexts = [
        '你的喜好', '你的家人', '你的缺点', '你的灵动',
        '你的血型', '你的优点', '你的声音', '你的性格',
        '你的名字', '你的不堪', '你的样子', '你的开朗',
        '你的嘴巴', '你的伤心', '你的窘迫',
        '你的生日', '你的鼻子', '你的快乐', '你的耳朵',
        '你的眼睛', '你的浪漫', '你的不甘', '你的难过',
        '你的星座', '你的腼腆', '你的天真', '你的固执',
        '你的经历', '你的朋友', '你的美',
        '你的笑容', '你的手', '你的侧脸', '你的背影',
        '你的温柔', '你的善良', '你的坚强', '你的真诚',
        '你的眼泪', '你的笑声', '你的害羞', '你的习惯',
        '你的梦想', '你的小脾气', '你的过去', '你的一切'
    ];

    const titleElement = document.getElementById('likeAllTitle');
    const container = document.getElementById('likeAllTexts');

    // 打字机效果显示标题
    let charIndex = 0;
    const typeInterval = setInterval(() => {
        if (charIndex < titleText.length) {
            titleElement.textContent += titleText[charIndex];
            charIndex++;
        } else {
            clearInterval(typeInterval);
            // 标题显示完成后，等待一下再开始显示其他文字
            setTimeout(() => {
                showLikeAllTexts();
            }, 1000);
        }
    }, 150);

    function showLikeAllTexts() {
        let delay = 0;
        const usedPositions = []; // 记录已使用的位置（包含宽高信息）
        const totalTexts = likeAllTexts.length;

        // 先记录中间标题的位置，避免其他文字与它重叠
        const titleRect = titleElement.getBoundingClientRect();
        usedPositions.push({
            x: 0, // 中心位置
            y: 0,
            width: titleRect.width,
            height: titleRect.height
        });

        likeAllTexts.forEach((text, index) => {
            setTimeout(() => {
                const p = document.createElement('p');
                p.className = 'like-all-text';
                p.textContent = text;

                // 先临时添加到DOM以获取尺寸
                p.style.position = 'absolute';
                p.style.visibility = 'hidden';
                container.appendChild(p);

                // 获取文字实际尺寸
                const textWidth = p.offsetWidth;
                const textHeight = p.offsetHeight;

                // 使用智能位置生成器（保护中心标题区域）
                const position = generateSmartPosition(textWidth, textHeight, usedPositions, totalTexts, true);
                const randomX = position.x;
                const randomY = position.y;
                const randomRotate = (Math.random() - 0.5) * 30; // -15度 到 15度

                // 记录位置和尺寸
                usedPositions.push({
                    x: randomX,
                    y: randomY,
                    width: textWidth,
                    height: textHeight
                });

                p.style.left = `${50 + randomX}%`;
                p.style.top = `${50 + randomY}%`;
                p.style.transform = `translate(-50%, -50%) rotate(${randomRotate}deg)`;
                p.style.visibility = 'visible';

                // 添加显示动画
                setTimeout(() => {
                    p.classList.add('show');
                }, 50);
            }, delay);

            delay += 300; // 每个文字间隔300ms
        });

        // 所有文字显示完后，跳转到下一页
        setTimeout(() => {
            const likeAllPage = document.getElementById('likeAllPage');
            likeAllPage.classList.add('fade-out');

            setTimeout(() => {
                likeAllPage.style.display = 'none';
                currentAnniversaryIndex++;
                showAnniversary(currentAnniversaryIndex);
            }, 1000);
        }, delay + 1500);
    }
}

// 显示"我会一直陪着你"页面
function showAlwaysWithYouPage() {
    const alwaysWithYouPage = document.getElementById('alwaysWithYouPage');
    const endingPage = document.getElementById('endingPage');

    if (!alwaysWithYouPage) {
        console.error('找不到 alwaysWithYouPage 元素');
        // 如果找不到元素，直接跳到下一页
        currentAnniversaryIndex++;
        showAnniversary(currentAnniversaryIndex);
        return;
    }

    // 隐藏结尾页面
    endingPage.classList.remove('show');
    endingPage.classList.add('hide');

    setTimeout(() => {
        endingPage.style.display = 'none';

        // 显示"我会一直陪着你"页面
        alwaysWithYouPage.style.display = 'flex';

        setTimeout(() => {
            alwaysWithYouPage.classList.add('show');
            startAlwaysWithYouAnimation();
        }, 100);
    }, 1000);
}

// "我会一直陪着你"动画
function startAlwaysWithYouAnimation() {
    const titleText = '我会一直陪着你';
    const alwaysWithYouTexts = [
        '你很善良', '你很重要', '我会给你最好的', '我很想你',
        '我会陪着你', '不要把自己困在过去', '我心疼你', '不要再为别人哭泣好不好',
        '我没有骗你', '不要自责', '要自信点', '我想和你做很多事',
        '你不是一个人', '你很特别', '没有人是完美的', '不要那么辛苦',
        '你笑起来很好看', '不要把自己藏起来', '你很可爱', '其实我一直都想对你说',
        '我真的很想抱抱你', '你不用逞强', '你很好', '我想给你很多很多的爱',
        '我爱你', '我会保护你', '你的眼睛很好看', '你真的很棒',
        '你喜欢的我都支持', '人都会犯错', '你对我意义重大', '你真的很好看',
        '我会一直在你身边', '无论发生什么我都在', '你可以依靠我', '你的感受很重要',
        '你值得被爱', '你会越来越好的', '慢慢来没关系', '你已经很努力了',
        '累了就休息一下', '你不需要完美', '做你自己就好', '我不会离开你',
        '我们一起面对未来', '我想陪你度过每一天'
    ];

    const titleElement = document.getElementById('alwaysWithYouTitle');
    const container = document.getElementById('alwaysWithYouTexts');

    // 打字机效果显示标题
    let charIndex = 0;
    const typeInterval = setInterval(() => {
        if (charIndex < titleText.length) {
            titleElement.textContent += titleText[charIndex];
            charIndex++;
        } else {
            clearInterval(typeInterval);
            // 标题显示完成后，等待一下再开始显示其他文字
            setTimeout(() => {
                showAlwaysWithYouTexts();
            }, 1000);
        }
    }, 150);

    function showAlwaysWithYouTexts() {
        let delay = 0;
        const usedPositions = []; // 记录已使用的位置（包含宽高信息）
        const totalTexts = alwaysWithYouTexts.length;

        // 先记录中间标题的位置，避免其他文字与它重叠
        const titleRect = titleElement.getBoundingClientRect();
        usedPositions.push({
            x: 0, // 中心位置
            y: 0,
            width: titleRect.width,
            height: titleRect.height
        });

        alwaysWithYouTexts.forEach((text, index) => {
            setTimeout(() => {
                const p = document.createElement('p');
                p.className = 'always-with-you-text';
                p.textContent = text;

                // 先临时添加到DOM以获取尺寸
                p.style.position = 'absolute';
                p.style.visibility = 'hidden';
                container.appendChild(p);

                // 获取文字实际尺寸
                const textWidth = p.offsetWidth;
                const textHeight = p.offsetHeight;

                // 使用智能位置生成器（保护中心标题区域）
                const position = generateSmartPosition(textWidth, textHeight, usedPositions, totalTexts, true);
                const randomX = position.x;
                const randomY = position.y;
                const randomRotate = (Math.random() - 0.5) * 30; // -15度 到 15度

                // 记录位置和尺寸
                usedPositions.push({
                    x: randomX,
                    y: randomY,
                    width: textWidth,
                    height: textHeight
                });

                p.style.left = `${50 + randomX}%`;
                p.style.top = `${50 + randomY}%`;
                p.style.transform = `translate(-50%, -50%) rotate(${randomRotate}deg)`;
                p.style.visibility = 'visible';

                // 添加显示动画
                setTimeout(() => {
                    p.classList.add('show');
                }, 50);
            }, delay);

            delay += 300; // 每个文字间隔300ms
        });

        // 所有文字显示完后，跳转到下一页
        setTimeout(() => {
            const alwaysWithYouPage = document.getElementById('alwaysWithYouPage');
            alwaysWithYouPage.classList.add('fade-out');

            setTimeout(() => {
                alwaysWithYouPage.style.display = 'none';
                currentAnniversaryIndex++;
                showAnniversary(currentAnniversaryIndex);
            }, 1000);
        }, delay + 1500);
    }
}

// 显示对不起页面
function showSorryPage() {
    const sorryPage = document.getElementById('sorryPage');
    const endingPage = document.getElementById('endingPage');

    if (!sorryPage) {
        console.error('找不到 sorryPage 元素');
        // 如果找不到元素，直接跳到下一页
        currentAnniversaryIndex++;
        showAnniversary(currentAnniversaryIndex);
        return;
    }

    // 隐藏结尾页面
    endingPage.classList.remove('show');
    endingPage.classList.add('hide');

    setTimeout(() => {
        endingPage.style.display = 'none';

        // 显示对不起页面
        sorryPage.style.display = 'flex';

        setTimeout(() => {
            sorryPage.classList.add('show');
            startSorryAnimation();
        }, 100);
    }, 1000);
}

// "对不起"动画
function startSorryAnimation() {
    const firstText = '我总是没能做好....';
    const sorryTexts = [
        '对不起', '我想你', '是我不好', '我太爱你了',
        '你不开心了', '不要离开我', '让你难过了',
        '总应你的事情没做好', '让你失望了',
        '我爱你', '我不想离开你', '伤害了你的心',
        '我好想你', '我总是自责', '是我的错',
        '我做错了', '我不够成熟', '我让你受委屈了',
        '我没照顾好你的感受', '我会改的', '我会努力变好',
        '我会学着理解你', '我会控制脾气', '我会更加珍惜',
        '请再给我一次机会', '我舍不得你', '没有你我好迷茫',
        '请原谅我', '我太任性了', '我不该那样对你',
        '我忽略了你', '我应该多关心你', '我会学会沟通',
        '我不该冷落你', '我会更用心', '我真的知道错了',
        '给我机会弥补', '我会证明给你看', '我想挽回',
        '不要放弃我们'
    ];

    const container = document.getElementById('sorryTexts');

    // 先显示第一句话（打字机效果）
    const firstP = document.createElement('p');
    firstP.className = 'sorry-text first';
    container.appendChild(firstP);

    // 打字机效果
    let charIndex = 0;
    const typeInterval = setInterval(() => {
        if (charIndex < firstText.length) {
            firstP.textContent += firstText[charIndex];
            charIndex++;
        } else {
            clearInterval(typeInterval);
            firstP.classList.add('show');

            // 第一句话显示完成后，等待1秒再显示其他文字
            setTimeout(() => {
                showOtherSorryTexts();
            }, 1000);
        }
    }, 150);

    function showOtherSorryTexts() {
        let delay = 0;
        const usedPositions = []; // 记录已使用的位置（包含宽高信息）
        const totalTexts = sorryTexts.length;

        // 先记录中间第一句话的位置，避免其他文字与它重叠
        const firstTextRect = firstP.getBoundingClientRect();
        usedPositions.push({
            x: 0, // 中心位置
            y: 0,
            width: firstTextRect.width,
            height: firstTextRect.height
        });

        sorryTexts.forEach((text, index) => {
            setTimeout(() => {
                const p = document.createElement('p');
                p.className = 'sorry-text';
                p.textContent = text;

                // 先临时添加到DOM以获取尺寸
                p.style.position = 'absolute';
                p.style.visibility = 'hidden';
                container.appendChild(p);

                // 获取文字实际尺寸
                const textWidth = p.offsetWidth;
                const textHeight = p.offsetHeight;

                // 使用智能位置生成器（保护中心标题区域）
                const position = generateSmartPosition(textWidth, textHeight, usedPositions, totalTexts, true);
                const randomX = position.x;
                const randomY = position.y;
                const randomRotate = (Math.random() - 0.5) * 30; // -15度 到 15度

                // 记录位置和尺寸
                usedPositions.push({
                    x: randomX,
                    y: randomY,
                    width: textWidth,
                    height: textHeight
                });

                p.style.left = `${50 + randomX}%`;
                p.style.top = `${50 + randomY}%`;
                p.style.transform = `translate(-50%, -50%) rotate(${randomRotate}deg)`;
                p.style.visibility = 'visible';

                // 添加显示动画
                setTimeout(() => {
                    p.classList.add('show');
                }, 50);
            }, delay);

            delay += 400;
        });

        // 所有文字显示完后，跳转到下一页
        setTimeout(() => {
            const sorryPage = document.getElementById('sorryPage');
            sorryPage.classList.add('fade-out');

            setTimeout(() => {
                sorryPage.style.display = 'none';
                currentAnniversaryIndex++;
                showAnniversary(currentAnniversaryIndex);
            }, 1000);
        }, delay + 1500);
    }
}

// 显示后悔页面
function showRegretPage() {
    const regretPage = document.getElementById('regretPage');

    // 显示后悔页面
    regretPage.style.display = 'flex';

    // 延迟后开始显示文字
    setTimeout(() => {
        regretPage.classList.add('show');
        startRegretAnimation();
    }, 500);
}

// 后悔文字动画
function startRegretAnimation() {
    const regretTexts = [
        '人总是在失去的时候说后悔',
        '后悔自己任性',
        '后悔没接电话',
        '后悔推开你没挽留',
        '后悔没有早知道',
        '后悔当初不好好说话',
        '后悔没好好对你',
        '后悔要嘴硬心软',
        '后悔说违心话',
        '后悔自己不懂事',
        '后悔没说清楚',
        '后悔没珍惜',
        '后悔太倔强',
        '后悔不够温柔',
        '后悔没多陪你',
        '后悔让你难过',
        '后悔没早点明白',
        '后悔伤害了你',
        '后悔没勇气',
        '后悔错过了',
        '后悔没说我爱你',
        '后悔没多看你一眼',
        '后悔没抓住你的手',
        '后悔没在意你的感受',
        '后悔总是让你等',
        '后悔错过那么多时光',
        '后悔总是惹你生气',
        '后悔太自私',
        '后悔不懂珍惜',
        '后悔没能让你幸福',
        '后悔失去了你',
        '后悔没能好好爱你'
    ];

    const container = document.getElementById('regretTexts');
    const firstText = regretTexts[0];
    const otherTexts = regretTexts.slice(1);

    // 先显示第一句话（打字机效果）
    const firstP = document.createElement('p');
    firstP.className = 'regret-text first';
    firstP.style.position = 'relative';
    firstP.style.left = '0';
    firstP.style.top = '0';
    firstP.style.transform = 'none';
    container.appendChild(firstP);

    // 打字机效果
    let charIndex = 0;
    const typeInterval = setInterval(() => {
        if (charIndex < firstText.length) {
            firstP.textContent += firstText[charIndex];
            charIndex++;
        } else {
            clearInterval(typeInterval);
            firstP.classList.add('show');

            // 第一句话显示完成后，等待1秒再显示其他文字
            setTimeout(() => {
                showOtherTexts();
            }, 1000);
        }
    }, 150);

    function showOtherTexts() {
        let delay = 0;
        const usedPositions = []; // 记录已使用的位置（包含宽高信息）
        const totalTexts = otherTexts.length;

        // 先记录中间第一句话的位置，避免其他文字与它重叠
        const firstTextRect = firstP.getBoundingClientRect();
        usedPositions.push({
            x: 0, // 中心位置
            y: 0,
            width: firstTextRect.width,
            height: firstTextRect.height
        });

        otherTexts.forEach((text, index) => {
            setTimeout(() => {
                const p = document.createElement('p');
                p.className = 'regret-text';
                p.textContent = text;

                // 先临时添加到DOM以获取尺寸
                p.style.position = 'absolute';
                p.style.visibility = 'hidden';
                container.appendChild(p);

                // 获取文字实际尺寸
                const textWidth = p.offsetWidth;
                const textHeight = p.offsetHeight;

                // 使用智能位置生成器（保护中心标题区域）
                const position = generateSmartPosition(textWidth, textHeight, usedPositions, totalTexts, true);
                const randomX = position.x;
                const randomY = position.y;
                const randomRotate = (Math.random() - 0.5) * 30; // -15度 到 15度

                // 记录位置和尺寸
                usedPositions.push({
                    x: randomX,
                    y: randomY,
                    width: textWidth,
                    height: textHeight
                });

                p.style.left = `${50 + randomX}%`;
                p.style.top = `${50 + randomY}%`;
                p.style.transform = `translate(-50%, -50%) rotate(${randomRotate}deg)`;
                p.style.visibility = 'visible';

                // 添加显示动画
                setTimeout(() => {
                    p.classList.add('show');
                }, 50);
            }, delay);

            delay += 500;
        });

        // 所有文字显示完后，跳转到第一个纪念日页面
        setTimeout(() => {
            const regretPage = document.getElementById('regretPage');
            regretPage.classList.add('fade-out');

            setTimeout(() => {
                regretPage.style.display = 'none';
                // 开始播放第一个纪念日
                currentAnniversaryIndex = 0;
                showAnniversary(currentAnniversaryIndex);
            }, 1000);
        }, delay + 1500);
    }
}

// 显示最终消息
function showFinalMessage() {
    const endingPage = document.getElementById('endingPage');
    const finalMessage = document.getElementById('finalMessage');

    // 确保页面完全隐藏
    endingPage.style.display = 'none';

    // 显示最终消息容器
    finalMessage.classList.add('show');

    // 播放音效
    if (window.soundManager) {
        window.soundManager.playPageTurn();
    }

    // 延迟1.2秒后启动粒子聚合文字效果
    setTimeout(() => {
        if (window.ParticleText) {
            const particleText = new window.ParticleText();
            particleText.initAllChars();
        }
    }, 1200);

    // 所有文字显示完成后（约6秒），让"我想你了"逐渐消失
    setTimeout(() => {
        const finalChars = document.querySelector('.final-chars');
        if (finalChars) {
            // 添加淡出动画
            finalChars.style.transition = 'opacity 2s ease, transform 2s ease';
            finalChars.style.opacity = '0';
            finalChars.style.transform = 'translateY(-30px)';
        }
    }, 6000);

    // 在"我想你了"消失后（约8.5秒），添加show-text class显示后续内容
    setTimeout(() => {
        finalMessage.classList.add('show-text');
    }, 8500);

    // 在淡出完成后，压缩文字容器的占位，让后续文本上移（更紧凑）
    setTimeout(() => {
        const finalChars = document.querySelector('.final-chars');
        if (finalChars) {
            finalChars.classList.add('compact');
        }
    }, 8200);
}

// 导出函数供main.js使用
window.endingAnimation = {
    start: startEndingAnimation
};


// ==================== 选择按钮交互 ====================
let noClickCount = 0;
const MAX_NO_CLICKS = 1; // 点击1次就跳转
let choiceButtonsInitialized = false; // 防止重复初始化
let shatterTriggered = false;
let finalChoiceMemoryReturnLocked = false;

function isFinalChoiceMemoryReturnLocked(finalMessage) {
    return finalChoiceMemoryReturnLocked || (finalMessage && finalMessage.classList.contains('memory-return'));
}

function setChoiceButtonsLocked(locked) {
    finalChoiceMemoryReturnLocked = locked;
    const choiceButtons = document.getElementById('choiceButtons');
    const buttons = choiceButtons
        ? Array.from(choiceButtons.querySelectorAll('.choice-btn'))
        : [document.getElementById('yesBtn'), document.getElementById('noBtn')].filter(Boolean);

    buttons.forEach(btn => {
        btn.disabled = locked;
        btn.style.pointerEvents = locked ? 'none' : '';
        btn.classList.toggle('memory-choice-disabled', locked);
        if (locked) {
            btn.setAttribute('aria-disabled', 'true');
        } else {
            btn.removeAttribute('aria-disabled');
        }
    });
}

function handleYesChoiceLegacy(finalMessage) {
    console.log('点击了愿意按钮');

    finalMessage.classList.add('leaving');
    finalMessage.style.pointerEvents = 'none';

    const loveMessage = document.getElementById('loveMessage');
    if (loveMessage) {
        loveMessage.classList.add('show');
        try { sessionStorage.setItem('showLoveMessage', 'true'); } catch (e) { }

        setTimeout(() => {
            setTimeout(() => {
                finalMessage.style.display = 'none';
                const endingAnimation = document.getElementById('endingAnimation');
                if (endingAnimation) {
                    endingAnimation.classList.add('leaving');
                    setTimeout(() => {
                        endingAnimation.style.display = 'none';
                    }, 1500);
                }
            }, 1500);

            animateText();
            createPolaroidDecoration();

            setTimeout(() => {
                createSlidingMedia();
            }, 800);
        }, 2500);
    } else {
        console.error('找不到loveMessage元素');
    }
}

function handleNoChoiceLegacy(finalMessage, noBtn) {
    noClickCount++;
    console.log('不愿意按钮点击次数:', noClickCount, '/', MAX_NO_CLICKS);

    if (noClickCount >= MAX_NO_CLICKS) {
        const endingAnimation = document.getElementById('endingAnimation');
        const farewellMessage = document.getElementById('farewellMessage');

        if (endingAnimation) {
            endingAnimation.style.opacity = '0';
            endingAnimation.style.pointerEvents = 'none';
        }
        finalMessage.style.pointerEvents = 'none';

        if (farewellMessage) {
            farewellMessage.classList.add('show');
        }

        try { sessionStorage.setItem('showLoveMessage', 'false'); } catch (e) { }
        window.scrollTo(0, 0);

        setTimeout(() => {
            finalMessage.style.display = 'none';
            if (endingAnimation) endingAnimation.style.display = 'none';
        }, 1200);
    } else {
        moveButtonRandomly(noBtn);
    }
}

function stripIdsFromClone(node) {
    if (!node) return node;
    if (node.removeAttribute) node.removeAttribute('id');
    node.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    return node;
}

function createScreenShatterOverlay() {
    const endingAnimation = document.getElementById('endingAnimation');
    const finalMessage = document.getElementById('finalMessage');
    const finalText = document.getElementById('finalText');
    if (!endingAnimation || !finalMessage) return null;

    const oldOverlay = document.getElementById('screenShatterOverlay');
    if (oldOverlay && oldOverlay.parentNode) {
        oldOverlay.parentNode.removeChild(oldOverlay);
    }

    const overlay = document.createElement('div');
    overlay.id = 'screenShatterOverlay';
    overlay.className = 'screen-shatter-overlay';
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const flash = document.createElement('div');
    flash.className = 'screen-shatter-flash';
    overlay.appendChild(flash);

    const impact = document.createElement('div');
    impact.className = 'screen-shatter-impact';
    overlay.appendChild(impact);

    const cracks = document.createElement('div');
    cracks.className = 'screen-shatter-cracks';
    const crackCount = 22;
    for (let i = 0; i < crackCount; i++) {
        const crack = document.createElement('span');
        crack.className = 'screen-crack';
        const angle = (360 / crackCount) * i + (Math.random() - 0.5) * 16;
        const length = Math.min(vw, vh) * (0.18 + Math.random() * 0.48);
        crack.style.width = `${length}px`;
        crack.style.transform = `rotate(${angle}deg) scaleX(0)`;
        crack.style.transitionDelay = `${(Math.random() * 0.12).toFixed(3)}s`;
        crack.style.setProperty('--crack-rotate', `${angle}deg`);
        cracks.appendChild(crack);
    }
    overlay.appendChild(cracks);

    const blackout = document.createElement('div');
    blackout.className = 'screen-shatter-blackout';
    overlay.appendChild(blackout);

    const particleCanvas = document.querySelector('.particle-text-canvas');
    if (particleCanvas && particleCanvas.width && particleCanvas.height) {
        const particleSnapshot = document.createElement('canvas');
        particleSnapshot.className = 'screen-shatter-particles';
        particleSnapshot.width = particleCanvas.width;
        particleSnapshot.height = particleCanvas.height;
        const particleCtx = particleSnapshot.getContext('2d');
        particleCtx.drawImage(particleCanvas, 0, 0);
        overlay.appendChild(particleSnapshot);
    }

    const rows = 6;
    const cols = 8;
    const pieceWidth = Math.ceil(vw / cols);
    const pieceHeight = Math.ceil(vh / rows);
    const currentScrollTop = finalText ? finalText.scrollTop : 0;
    const background = getComputedStyle(endingAnimation).background;

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const left = col * pieceWidth;
            const top = row * pieceHeight;
            const width = Math.min(pieceWidth, vw - left);
            const height = Math.min(pieceHeight, vh - top);

            const piece = document.createElement('div');
            piece.className = 'screen-shard';
            piece.style.left = `${left}px`;
            piece.style.top = `${top}px`;
            piece.style.width = `${width}px`;
            piece.style.height = `${height}px`;
            piece.style.background = background;
            piece.style.transitionDelay = `${(Math.random() * 0.14).toFixed(3)}s`;
            const cut1 = 4 + Math.random() * 14;
            const cut2 = 82 + Math.random() * 14;
            const cut3 = 80 + Math.random() * 16;
            const cut4 = 3 + Math.random() * 12;
            piece.style.clipPath = `polygon(${cut1}% 0%, 100% ${4 + Math.random() * 12}%, ${cut2}% 100%, 0% ${cut3}%, ${cut4}% ${42 + Math.random() * 16}%)`;

            const centerX = left + width / 2;
            const centerY = top + height / 2;
            const dx = centerX - vw / 2;
            const dy = centerY - vh / 2;
            const length = Math.hypot(dx, dy) || 1;
            const travel = 420 + Math.random() * 620;
            const tx = dx / length * travel + (Math.random() - 0.5) * 280;
            const ty = dy / length * travel + (Math.random() - 0.5) * 320;
            const rot = (Math.random() - 0.5) * 210;
            const scale = 0.66 + Math.random() * 1.1;

            piece.style.setProperty('--tx', `${tx}px`);
            piece.style.setProperty('--ty', `${ty}px`);
            piece.style.setProperty('--rot', `${rot}deg`);
            piece.style.setProperty('--scale', String(scale));

            const clone = stripIdsFromClone(finalMessage.cloneNode(true));
            clone.style.position = 'absolute';
            clone.style.top = `${-top}px`;
            clone.style.left = `${-left}px`;
            clone.style.width = `${vw}px`;
            clone.style.height = `${vh}px`;
            clone.style.display = 'flex';
            clone.style.margin = '0';
            clone.style.opacity = '1';
            clone.style.transform = 'none';
            clone.style.filter = 'none';
            clone.style.pointerEvents = 'none';

            const cloneFinalText = clone.querySelector('.final-text');
            if (cloneFinalText) {
                cloneFinalText.scrollTop = currentScrollTop;
                cloneFinalText.style.pointerEvents = 'none';
            }

            piece.appendChild(clone);
            overlay.appendChild(piece);
        }
    }

    document.body.appendChild(overlay);
    return overlay;
}

function playScreenShatter(onComplete) {
    if (shatterTriggered) return;
    shatterTriggered = true;

    const endingAnimation = document.getElementById('endingAnimation');
    const finalMessage = document.getElementById('finalMessage');
    const particleCanvas = document.querySelector('.particle-text-canvas');
    const overlay = createScreenShatterOverlay();

    if (!endingAnimation || !finalMessage || !overlay) {
        shatterTriggered = false;
        if (typeof onComplete === 'function') onComplete();
        return;
    }

    finalMessage.style.opacity = '0';
    finalMessage.style.pointerEvents = 'none';
    endingAnimation.style.background = '#000';

    if (particleCanvas) {
        particleCanvas.style.transition = 'opacity 0.25s ease';
        particleCanvas.style.opacity = '0';
    }

    requestAnimationFrame(() => {
        overlay.classList.add('explode');
    });

    setTimeout(() => {
        if (typeof onComplete === 'function') onComplete();
    }, 1250);

    setTimeout(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        shatterTriggered = false;
    }, 2050);
}

function clampParticleValue(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function easeParticleOut(t) {
    return 1 - Math.pow(1 - t, 3);
}

function easeParticleIn(t) {
    return t * t * t;
}

function pushParticleSeed(seeds, x, y, color, alpha, size) {
    seeds.push({
        x,
        y,
        color,
        alpha,
        size,
        phase: Math.random() * Math.PI * 2
    });
}

function pushRectParticles(seeds, element, count, colors, alphaRange, sizeRange) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    for (let i = 0; i < count; i++) {
        const x = rect.left + Math.random() * rect.width;
        const y = rect.top + Math.random() * rect.height;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const alpha = alphaRange[0] + Math.random() * (alphaRange[1] - alphaRange[0]);
        const size = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
        pushParticleSeed(seeds, x, y, color, alpha, size);
    }
}

function pushCanvasParticles(seeds, sourceCanvas, limit) {
    if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return;

    const rect = sourceCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    let imageData;
    try {
        imageData = sourceCanvas.getContext('2d').getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
    } catch (e) {
        return;
    }

    const data = imageData.data;
    let picked = 0;
    let attempts = 0;
    const maxAttempts = limit * 18;

    while (picked < limit && attempts < maxAttempts) {
        attempts++;
        const sx = Math.floor(Math.random() * sourceCanvas.width);
        const sy = Math.floor(Math.random() * sourceCanvas.height);
        const idx = (sy * sourceCanvas.width + sx) * 4;
        const alpha = data[idx + 3];

        if (alpha > 18) {
            const x = rect.left + sx / sourceCanvas.width * rect.width;
            const y = rect.top + sy / sourceCanvas.height * rect.height;
            const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
            const color = brightness > 180 ? 0 : 1 + Math.floor(Math.random() * 3);
            pushParticleSeed(seeds, x, y, color, 0.65 + Math.random() * 0.35, 1.1 + Math.random() * 2.2);
            picked++;
        }
    }
}

function createParticleSeeds(vw, vh) {
    const seeds = [];
    const baseCount = Math.min(2800, Math.max(1500, Math.floor(vw * vh / 540)));
    const paletteCount = 5;

    for (let i = 0; i < baseCount; i++) {
        const x = Math.random() * vw;
        const y = Math.random() * vh;
        const color = Math.floor(Math.random() * paletteCount);
        const alpha = 0.18 + Math.random() * 0.5;
        const size = 0.8 + Math.random() * 2.1;
        pushParticleSeed(seeds, x, y, color, alpha, size);
    }

    pushRectParticles(seeds, document.getElementById('finalMessage'), 850, [0, 1, 2, 4], [0.42, 0.95], [1.1, 3.1]);
    pushRectParticles(seeds, document.getElementById('finalText'), 650, [0, 1, 4], [0.55, 1], [1, 2.6]);
    pushRectParticles(seeds, document.getElementById('choiceButtons'), 260, [0, 2, 4], [0.55, 1], [1.2, 3]);
    pushCanvasParticles(seeds, document.querySelector('.particle-text-canvas'), 950);

    return seeds;
}

function playFullScreenParticleShatter(onComplete) {
    if (shatterTriggered) return;
    shatterTriggered = true;

    const endingAnimation = document.getElementById('endingAnimation');
    const finalMessage = document.getElementById('finalMessage');
    const particleCanvas = document.querySelector('.particle-text-canvas');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.45);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: true });

    canvas.className = 'particle-shatter-canvas';
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    document.body.appendChild(canvas);

    const seeds = createParticleSeeds(vw, vh);
    const count = seeds.length;
    const x0 = new Float32Array(count);
    const y0 = new Float32Array(count);
    const vx = new Float32Array(count);
    const vy = new Float32Array(count);
    const size = new Float32Array(count);
    const alpha = new Float32Array(count);
    const delay = new Float32Array(count);
    const phase = new Float32Array(count);
    const color = new Uint8Array(count);
    const colorBuckets = [[], [], [], [], []];
    const centerX = vw / 2;
    const centerY = vh / 2;
    const maxDistance = Math.hypot(centerX, centerY);

    for (let i = 0; i < count; i++) {
        const seed = seeds[i];
        const dx = seed.x - centerX;
        const dy = seed.y - centerY;
        const len = Math.hypot(dx, dy) || 1;
        const distanceRatio = len / maxDistance;
        const speed = 160 + Math.random() * 330 + distanceRatio * 260;
        x0[i] = seed.x;
        y0[i] = seed.y;
        vx[i] = dx / len * speed + (Math.random() - 0.5) * 150;
        vy[i] = dy / len * speed + (Math.random() - 0.5) * 150;
        size[i] = seed.size;
        alpha[i] = seed.alpha;
        delay[i] = Math.random() * 0.2 + distanceRatio * 0.12;
        phase[i] = seed.phase;
        color[i] = seed.color;
        colorBuckets[color[i]].push(i);
    }

    const palette = [
        '255,255,255',
        '255,190,210',
        '255,112,166',
        '176,126,255',
        '255,228,236'
    ];
    const fillStyles = palette.map(rgb => `rgb(${rgb})`);
    const duration = 3800;
    const revealAt = 2850;
    let callbackDone = false;
    let rafId = null;
    let startTime = performance.now();
    let lastFrameTime = startTime;
    let slowFrameCount = 0;
    let renderStep = 1;

    if (finalMessage) {
        finalMessage.style.transition = 'opacity 0.75s ease, filter 0.75s ease, transform 0.75s ease';
        finalMessage.style.opacity = '0';
        finalMessage.style.filter = 'blur(10px)';
        finalMessage.style.transform = 'scale(1.018)';
        finalMessage.style.pointerEvents = 'none';
    }

    if (endingAnimation) {
        endingAnimation.style.transition = 'background 1.6s ease';
        endingAnimation.style.background = '#000';
    }

    if (particleCanvas) {
        particleCanvas.style.transition = 'opacity 0.6s ease, filter 0.6s ease';
        particleCanvas.style.opacity = '0';
        particleCanvas.style.filter = 'blur(8px)';
    }

    function render(now) {
        const frameDelta = now - lastFrameTime;
        lastFrameTime = now;

        if (frameDelta > 26) {
            slowFrameCount++;
        } else if (frameDelta < 19 && slowFrameCount > 0) {
            slowFrameCount--;
        }

        renderStep = slowFrameCount > 6 ? 2 : 1;

        const elapsed = now - startTime;
        const t = clampParticleValue(elapsed / duration, 0, 1);
        const blackAlpha = clampParticleValue(0.05 + t * 0.9, 0.05, 0.95);

        ctx.clearRect(0, 0, vw, vh);
        ctx.fillStyle = `rgba(0, 0, 0, ${blackAlpha})`;
        ctx.fillRect(0, 0, vw, vh);
        ctx.globalCompositeOperation = 'lighter';

        for (let c = 0; c < colorBuckets.length; c++) {
            const bucket = colorBuckets[c];
            ctx.fillStyle = fillStyles[c];

            for (let b = 0; b < bucket.length; b += renderStep) {
                const i = bucket[b];
                const local = clampParticleValue((t - delay[i]) / (1 - delay[i]), 0, 1);
                if (local <= 0) continue;

                const move = easeParticleOut(local);
                const fade = 1 - easeParticleIn(clampParticleValue((local - 0.48) / 0.52, 0, 1));
                const wave = Math.sin(local * Math.PI * 4 + phase[i]) * 18 * (1 - local);
                const px = x0[i] + vx[i] * move + wave;
                const py = y0[i] + vy[i] * move + 90 * local * local;
                const particleSize = size[i] * (1 + local * 0.9);

                ctx.globalAlpha = alpha[i] * fade;
                ctx.fillRect(px, py, particleSize, particleSize);
            }
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        if (!callbackDone && elapsed >= revealAt) {
            callbackDone = true;
            if (typeof onComplete === 'function') onComplete();
        }

        if (t < 1) {
            rafId = requestAnimationFrame(render);
        } else {
            if (!callbackDone && typeof onComplete === 'function') {
                callbackDone = true;
                onComplete();
            }

            canvas.style.opacity = '0';
            setTimeout(() => {
                if (rafId) cancelAnimationFrame(rafId);
                if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
                shatterTriggered = false;
            }, 1200);
        }
    }

    rafId = requestAnimationFrame(render);
}

// 监听滚动，当滚动到底部时显示按钮
function initChoiceButtons() {
    // 如果已经初始化过，直接返回
    if (choiceButtonsInitialized) {
        console.log('按钮已经初始化过，跳过');
        return;
    }

    const finalText = document.getElementById('finalText');
    const finalMessage = document.getElementById('finalMessage');
    const yesBtn = document.getElementById('yesBtn');
    const noBtn = document.getElementById('noBtn');
    const farewellMessage = document.getElementById('farewellMessage');

    if (!finalText || !finalMessage || !yesBtn || !noBtn) return;

    // 标记为已初始化
    choiceButtonsInitialized = true;
    console.log('按钮初始化完成');

    setChoiceButtonsLocked(isFinalChoiceMemoryReturnLocked(finalMessage));

    // 监听滚动
    finalText.addEventListener('scroll', () => {
        const scrollTop = finalText.scrollTop;
        const scrollHeight = finalText.scrollHeight;
        const clientHeight = finalText.clientHeight;

        // 滚动到底部
        if (scrollTop + clientHeight >= scrollHeight - 10) {
            finalMessage.classList.add('show-buttons');
        }
    });

    // 统一定义界面破碎并跳转的逻辑
    const handleShatterAndShowGallery = () => {
        if (isFinalChoiceMemoryReturnLocked(finalMessage)) return;
        if (shatterTriggered) return;
        playFullScreenParticleShatter(() => {
            showLastMeetPage();
        });
    };

    // 绑定按钮事件
    yesBtn.addEventListener('click', handleShatterAndShowGallery);
    noBtn.addEventListener('click', handleShatterAndShowGallery);
}

// 在showFinalMessage中调用初始化
const originalShowFinalMessage = showFinalMessage;
showFinalMessage = function () {
    originalShowFinalMessage();

    // 延迟初始化按钮交互（"我想你了"消失后）
    setTimeout(() => {
        console.log('初始化按钮交互');
        initChoiceButtons();
    }, 9000);
};


let lastMeetActiveSoundVideo = null;
let lastMeetSoundTimer = null;
let lastMeetFinalTransitionTimer = null;
let goodnightToArchiveTimer = null;
let memoryArchiveLoadedCount = 0;
let memoryArchiveFilesCache = [];
let memoryArchiveIsLoading = false;

function fadeLastMeetVideoVolume(video, from, to, duration, onComplete) {
    const start = performance.now();

    function update(now) {
        const progress = clampParticleValue((now - start) / duration, 0, 1);
        video.volume = from + (to - from) * progress;

        if (progress < 1) {
            requestAnimationFrame(update);
        } else if (typeof onComplete === 'function') {
            onComplete();
        }
    }

    requestAnimationFrame(update);
}

function playBriefLastMeetVideoSound(video) {
    if (!(video instanceof HTMLVideoElement)) return;

    if (lastMeetSoundTimer) {
        clearTimeout(lastMeetSoundTimer);
        lastMeetSoundTimer = null;
    }

    if (lastMeetActiveSoundVideo && lastMeetActiveSoundVideo !== video) {
        lastMeetActiveSoundVideo.volume = 0;
        lastMeetActiveSoundVideo.muted = true;
    }

    lastMeetActiveSoundVideo = video;
    video.volume = 0;
    video.muted = false;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
            video.muted = true;
            video.volume = 0;
            video.play().catch(() => {});
        });
    }

    fadeLastMeetVideoVolume(video, 0, 0.42, 350);

    lastMeetSoundTimer = setTimeout(() => {
        fadeLastMeetVideoVolume(video, video.volume, 0, 450, () => {
            video.muted = true;
            video.volume = 0;
            if (lastMeetActiveSoundVideo === video) {
                lastMeetActiveSoundVideo = null;
            }
        });
    }, 1200);
}

function stopLastMeetVideoSound() {
    if (lastMeetSoundTimer) {
        clearTimeout(lastMeetSoundTimer);
        lastMeetSoundTimer = null;
    }

    if (lastMeetActiveSoundVideo) {
        lastMeetActiveSoundVideo.volume = 0;
        lastMeetActiveSoundVideo.muted = true;
        lastMeetActiveSoundVideo = null;
    }
}

function showConcertMemoryPage() {
    stopLastMeetVideoSound();

    const lastMeetPage = document.getElementById('lastMeetPage');
    const concertMemoryPage = document.getElementById('concertMemoryPage');
    if (!concertMemoryPage) return;

    if (lastMeetPage) {
        lastMeetPage.querySelectorAll('video').forEach(video => {
            video.volume = 0;
            video.muted = true;
        });
    }

    concertMemoryPage.style.display = 'flex';
    concertMemoryPage.classList.remove('fade-out');
    void concertMemoryPage.offsetWidth;
    concertMemoryPage.classList.add('show');

    setTimeout(() => {
        if (lastMeetPage) {
            lastMeetPage.style.display = 'none';
        }
    }, 2000);

    const card = concertMemoryPage.querySelector('.concert-memory-card');
    const lines = concertMemoryPage.querySelectorAll('.concert-memory-card p');
    lines.forEach(line => line.classList.remove('show'));

    let lineDelay = 1200;
    lines.forEach(line => {
        setTimeout(() => {
            line.classList.add('show');
            if (card) {
                card.scrollTo({
                    top: Math.max(0, line.offsetTop - card.clientHeight / 2),
                    behavior: 'smooth'
                });
            }
        }, lineDelay);
        lineDelay += 850;
    });

    setTimeout(() => {
        showGoodnightPage();
    }, lineDelay + 3600);
}

function showGoodnightPage() {
    const concertMemoryPage = document.getElementById('concertMemoryPage');
    const goodnightPage = document.getElementById('goodnightPage');
    if (!goodnightPage) return;

    if (goodnightToArchiveTimer) {
        clearTimeout(goodnightToArchiveTimer);
        goodnightToArchiveTimer = null;
    }

    goodnightPage.style.display = 'flex';
    void goodnightPage.offsetWidth;
    goodnightPage.classList.add('show');

    setTimeout(() => {
        if (concertMemoryPage) {
            concertMemoryPage.style.display = 'none';
        }
    }, 2000);

    goodnightToArchiveTimer = setTimeout(() => {
        showFinalChoiceMemoryReturn();
    }, 5000);
}

const memoryArchiveExtraMediaFiles = [
    'img/13bf8545f8f86acbe3e63faa2d2be46f.mp4',
    'img/1db2555dba91b6d7c1a736f24dc7e469.jpg',
    'img/2102235343c71587d2df634624aeed8b.jpg',
    'img/23543556f81de312fe58b5692454d462.jpg',
    'img/244e25f0aa537c064553b7ddfea7625b.mp4',
    'img/27d7bd02e0d1ffbe9148180cc6871383.jpg',
    'img/2c1e119a93b4be846df19f5477ee6bae.jpg',
    'img/34c73a5a279717c885234ef6d6fe7da3.jpg',
    'img/3a971b945ca4a99e73b8972c79227d9a.jpg',
    'img/461299c10bd068a98afbb117526da139.mp4',
    'img/5165188829482b4d2909a7a69835b236.jpg',
    'img/53060074a9044e3ab3db75a5f08ee7d6.mp4',
    'img/69ed6fcf81ee05e8f8afc259d9af1ff7.mp4',
    'img/6cd806008aa39849322610807a00a508.mp4',
    'img/6ce3ea06b2f10a41fa15f8a7705c0209.mp4',
    'img/6e57fe0490277a0227291ded6e029858.mp4',
    'img/6f62f576e9db161109e6cde88b451372.jpg',
    'img/79283bc6d0086005bb1dd54da4e10c96.mp4',
    'img/7a0e53e0842786e2013361f1804c49b6.mp4',
    'img/9fbd41c0b1253e5ed544435c5489cd56.jpg',
    'img/aa956c4f06813b29e6013aeeefe80bcd.jpg',
    'img/acff9ade1f587606f2a8de24601aaa62.mp4',
    'img/ad299ed8bd888f92802212a8f9b55a39.jpg',
    'img/ad640f9054b30a3343ad71ad8ef3a028.jpg',
    'img/ba14528c619d81f8eb208c6cbedf9d69.jpg',
    'img/bf92700ffc94568886bc24c2480b3f1a.jpg',
    'img/c8c8c8d5e7556bf9a511bc459c4e4e53.mp4',
    'img/dbe0bf797a5bbd70ae66b2db09c0a703.jpg',
    'img/dc28ccb895012dd1f7918c2074e9222e.jpg',
    'img/dfa24652d80aa451a36d26599eeef8b7.jpg',
    'img/ff5f1f7e8cbb56c693fdb31d0c9e6c8e.jpg'
];

function getMemoryArchiveFiles() {
    return [...new Set([...allMediaFiles, ...memoryArchiveExtraMediaFiles])];
}

function getMemoryArchiveDate(file) {
    const dateMatch = file.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/);
    if (!dateMatch) return '2025.10.25';

    const year = dateMatch[1];
    const month = dateMatch[2].padStart(2, '0');
    const day = dateMatch[3].padStart(2, '0');
    return `${year}.${month}.${day}`;
}

function createMemoryArchiveCard(file, index) {
    const card = document.createElement('div');
    const isVideo = file.toLowerCase().endsWith('.mp4');
    const tilt = ((index % 9) - 4) * 0.65;
    card.className = 'memory-polaroid-card';
    card.style.setProperty('--tilt', `${tilt}deg`);

    if (isVideo) {
        const video = document.createElement('video');
        video.src = file;
        video.muted = true;
        video.loop = true;
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        card.appendChild(video);
    } else {
        const img = document.createElement('img');
        img.src = file;
        img.alt = 'Memory';
        img.loading = 'lazy';
        img.decoding = 'async';
        card.appendChild(img);
    }

    const dateLabel = document.createElement('div');
    dateLabel.className = 'memory-polaroid-date';
    dateLabel.textContent = getMemoryArchiveDate(file);
    card.appendChild(dateLabel);

    card.addEventListener('click', (e) => {
        if (isVideo && e.target !== card) return;
        openLightbox(file, isVideo);
    });

    return card;
}

function loadMemoryArchiveBatch() {
    const gallery = document.getElementById('memoryArchiveGallery');
    const loader = document.getElementById('memoryArchiveLoader');
    if (!gallery || memoryArchiveIsLoading || memoryArchiveLoadedCount >= memoryArchiveFilesCache.length) return;

    memoryArchiveIsLoading = true;
    const batchSize = 8;
    const start = memoryArchiveLoadedCount;
    const end = Math.min(start + batchSize, memoryArchiveFilesCache.length);
    const fragment = document.createDocumentFragment();
    const cards = [];

    for (let i = start; i < end; i++) {
        const card = createMemoryArchiveCard(memoryArchiveFilesCache[i], i);
        cards.push(card);
        fragment.appendChild(card);
    }

    gallery.appendChild(fragment);
    memoryArchiveLoadedCount = end;

    cards.forEach((card, index) => {
        requestAnimationFrame(() => {
            setTimeout(() => {
                card.classList.add('show');
            }, index * 70);
        });
    });

    if (loader && memoryArchiveLoadedCount >= memoryArchiveFilesCache.length) {
        loader.textContent = '所有回忆都在这里了';
    }

    setTimeout(() => {
        memoryArchiveIsLoading = false;
    }, cards.length * 70 + 500);
}

function handleMemoryArchiveScroll() {
    const page = document.getElementById('memoryArchivePage');
    if (!page || !page.classList.contains('gallery-ready')) return;

    if (page.scrollTop + page.clientHeight >= page.scrollHeight - 900) {
        loadMemoryArchiveBatch();
    }
}

function showFinalChoiceMemoryReturn() {
    const goodnightPage = document.getElementById('goodnightPage');
    const endingAnimation = document.getElementById('endingAnimation');
    const finalMessage = document.getElementById('finalMessage');
    const finalText = document.getElementById('finalText');
    const choiceButtons = document.getElementById('choiceButtons');
    const sourceLine = finalText ? finalText.querySelector('.final-paragraph:last-child') : null;

    if (!finalMessage || !finalText || !sourceLine) {
        showMemoryArchivePage();
        return;
    }

    if (endingAnimation) {
        endingAnimation.style.display = 'block';
        endingAnimation.style.opacity = '';
        endingAnimation.style.pointerEvents = '';
        endingAnimation.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        endingAnimation.style.zIndex = '6250';
        endingAnimation.classList.remove('leaving');
        endingAnimation.classList.add('active');
    }

    finalMessage.classList.remove('leaving', 'memory-return', 'memory-marking', 'memory-extracting');
    finalMessage.classList.add('show', 'show-text', 'show-buttons', 'memory-return');
    finalMessage.style.display = 'flex';
    finalMessage.style.opacity = '1';
    finalMessage.style.filter = '';
    finalMessage.style.transform = '';
    finalMessage.style.transition = '';
    finalMessage.style.pointerEvents = '';
    finalText.style.opacity = '1';
    finalText.style.transform = 'translateY(0)';
    finalText.style.animation = 'none';
    if (choiceButtons) {
        choiceButtons.style.display = 'flex';
        choiceButtons.style.opacity = '1';
        choiceButtons.style.transform = 'translateY(0)';
        choiceButtons.style.animation = 'none';
        choiceButtons.querySelectorAll('.choice-btn').forEach(btn => {
            btn.style.opacity = '1';
        });
    }
    setChoiceButtonsLocked(true);

    const focusSpan = prepareMemorySourceLine(sourceLine);

    void finalMessage.offsetWidth;

    requestAnimationFrame(() => {
        if (focusSpan) focusSpan.classList.add('ready');
        finalText.scrollTop = finalText.scrollHeight;
        finalMessage.scrollTop = finalMessage.scrollHeight;
    });

    setTimeout(() => {
        if (goodnightPage) {
            goodnightPage.style.display = 'none';
        }
    }, 1800);

    setTimeout(() => {
        playMemoryExtractionFromFinalMessage();
    }, 7000);
}

function prepareMemorySourceLine(sourceLine) {
    if (!sourceLine) return null;

    const sourceText = '那么 你还愿意和我继续我们的第1147天吗 如同我这个网站的名称 是我们的故事 还是我的回忆';
    sourceLine.classList.add('memory-source-line');
    sourceLine.innerHTML = '';

    const beforeSpan = document.createElement('span');
    beforeSpan.className = 'memory-source-before';
    beforeSpan.textContent = '那么 你还愿意和我继续我们的第1147天吗 如同我这个网站的名称 ';

    const choiceSpan = document.createElement('span');
    choiceSpan.className = 'memory-choice-phrase';

    const storySpan = document.createElement('span');
    storySpan.className = 'memory-source-fade memory-story-part';
    storySpan.textContent = '是我们的故事';

    const middleSpan = document.createElement('span');
    middleSpan.className = 'memory-source-fade memory-memory-prefix';
    middleSpan.textContent = ' 还';

    const focusSpan = document.createElement('span');
    focusSpan.className = 'memory-source-focus memory-memory-part';
    focusSpan.textContent = '是我的回忆';

    choiceSpan.appendChild(storySpan);
    choiceSpan.appendChild(middleSpan);
    choiceSpan.appendChild(focusSpan);

    sourceLine.appendChild(beforeSpan);
    sourceLine.appendChild(choiceSpan);

    if (!sourceLine.textContent.trim()) {
        sourceLine.textContent = sourceText;
    }

    return focusSpan;
}

function getMemoryTextParticlePoints(options) {
    const text = options.text;
    const fontSize = options.fontSize;
    const fontWeight = options.fontWeight || '700';
    const fontFamily = options.fontFamily || "'STKaiti', 'KaiTi', serif";
    const width = Math.max(1, Math.ceil(options.width));
    const height = Math.max(1, Math.ceil(options.height));
    const screenLeft = options.screenLeft || 0;
    const screenTop = options.screenTop || 0;
    const sampleRate = options.sampleRate || 4;
    const maxPoints = options.maxPoints || 1400;
    const temp = document.createElement('canvas');
    const ctx = temp.getContext('2d');

    temp.width = width;
    temp.height = height;
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2);

    const data = ctx.getImageData(0, 0, width, height).data;
    const points = [];

    for (let y = 0; y < height; y += sampleRate) {
        for (let x = 0; x < width; x += sampleRate) {
            const index = (y * width + x) * 4;
            if (data[index + 3] > 100) {
                points.push({
                    x: screenLeft + x,
                    y: screenTop + y
                });
            }
        }
    }

    for (let i = points.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tempPoint = points[i];
        points[i] = points[j];
        points[j] = tempPoint;
    }

    if (points.length > maxPoints) {
        points.length = maxPoints;
    }

    return points;
}

function createMemoryParticleSprites(colors) {
    const spriteSize = 64;
    return colors.map(color => {
        const sprite = document.createElement('canvas');
        sprite.width = spriteSize;
        sprite.height = spriteSize;

        const spriteCtx = sprite.getContext('2d');
        const transparentColor = color.replace(/,\s*[\d.]+\)$/, ',0)');
        const gradient = spriteCtx.createRadialGradient(spriteSize / 2, spriteSize / 2, 0, spriteSize / 2, spriteSize / 2, spriteSize / 2);

        gradient.addColorStop(0, color);
        gradient.addColorStop(0.45, color);
        gradient.addColorStop(1, transparentColor);
        spriteCtx.fillStyle = gradient;
        spriteCtx.fillRect(0, 0, spriteSize, spriteSize);

        return sprite;
    });
}

function drawMemoryParticle(ctx, particle, alpha, size, sprites) {
    const sprite = sprites[particle.colorIndex] || sprites[0];
    if (!sprite) return;

    ctx.save();
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rotation);
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, -size * 1.2, -size * 2.2, size * 2.4, size * 4.4);
    ctx.restore();
}

function createMemorySplitFocusOverlay() {
    const storySpan = document.querySelector('.memory-story-part');
    const prefixSpan = document.querySelector('.memory-memory-prefix');
    const focusSpan = document.querySelector('.memory-memory-part');
    const storyRect = storySpan ? storySpan.getBoundingClientRect() : null;
    const prefixRect = prefixSpan ? prefixSpan.getBoundingClientRect() : null;
    const focusRect = focusSpan ? focusSpan.getBoundingClientRect() : null;
    const overlay = document.createElement('div');
    const left = document.createElement('div');
    const right = document.createElement('div');
    const rightPrefix = document.createElement('span');
    const rightFocus = document.createElement('span');
    overlay.className = 'memory-split-focus-overlay';
    left.className = 'memory-split-word memory-split-left';
    right.className = 'memory-split-word memory-split-right';
    rightPrefix.className = 'memory-split-prefix';
    rightFocus.className = 'memory-split-focus';

    left.textContent = '是我们的故事';
    rightPrefix.textContent = '还';
    rightFocus.textContent = '是我的回忆';
    right.appendChild(rightPrefix);
    right.appendChild(rightFocus);
    overlay.appendChild(left);
    overlay.appendChild(right);
    document.body.appendChild(overlay);

    if (storyRect) {
        left.style.left = `${storyRect.left + storyRect.width / 2}px`;
        left.style.top = `${storyRect.top + storyRect.height / 2}px`;
        left.style.fontSize = `${Math.max(storyRect.height, 24)}px`;
    }

    if (prefixRect && focusRect) {
        const rightLeft = prefixRect.left;
        const rightRight = focusRect.right;
        const rightTop = Math.min(prefixRect.top, focusRect.top);
        const rightBottom = Math.max(prefixRect.bottom, focusRect.bottom);
        right.style.left = `${rightLeft + (rightRight - rightLeft) / 2}px`;
        right.style.top = `${rightTop + (rightBottom - rightTop) / 2}px`;
        right.style.fontSize = `${Math.max(rightBottom - rightTop, 24)}px`;
    }

    requestAnimationFrame(() => {
        overlay.classList.add('ready');

        requestAnimationFrame(() => {
            overlay.classList.add('show');
            left.style.left = '25vw';
            left.style.top = '50vh';
            left.style.fontSize = '';
            right.style.left = '75vw';
            right.style.top = '50vh';
            right.style.fontSize = '';
        });
    });

    return {
        overlay,
        focusSpan: rightFocus,
        getFocusSpan: () => rightFocus,
        remove() {
            overlay.classList.add('extracting');
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            }, 1300);
        }
    };
}

function playSmoothMemoryTextExtraction(focusSpan, clone) {
    const sourceRect = focusSpan ? focusSpan.getBoundingClientRect() : null;
    const computed = focusSpan ? window.getComputedStyle(focusSpan) : null;
    const sourceFontSize = computed ? parseFloat(computed.fontSize) || 24 : 24;
    const sourceFontWeight = computed ? computed.fontWeight || '400' : '400';
    const sourceFontFamily = computed ? computed.fontFamily || "'STKaiti', 'KaiTi', serif" : "'STKaiti', 'KaiTi', serif";
    const sourceLeft = sourceRect ? sourceRect.left - 8 : window.innerWidth / 2 - 40;
    const sourceTop = sourceRect ? sourceRect.top - 8 : window.innerHeight / 2 - 20;
    const sourceWidth = sourceRect ? sourceRect.width + 16 : 80;
    const sourceHeight = sourceRect ? sourceRect.height + 16 : 40;
    const targetFontSize = Math.min(112, Math.max(38, window.innerWidth * 0.08));
    const targetFontWeight = '700';
    const targetFontFamily = sourceFontFamily;
    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');

    measureCtx.font = `${targetFontWeight} ${targetFontSize}px ${targetFontFamily}`;

    const targetWidth = Math.ceil(measureCtx.measureText('是我的回忆').width + targetFontSize * 1.35);
    const targetHeight = Math.ceil(targetFontSize * 1.75);
    const targetLeft = window.innerWidth / 2 - targetWidth / 2;
    const targetTop = window.innerHeight / 2 - targetHeight / 2;
    let sourcePoints = getMemoryTextParticlePoints({
        text: '是我的回忆',
        fontSize: sourceFontSize,
        fontWeight: sourceFontWeight,
        fontFamily: sourceFontFamily,
        width: sourceWidth,
        height: sourceHeight,
        screenLeft: sourceLeft,
        screenTop: sourceTop,
        sampleRate: 2,
        maxPoints: 900
    });
    let targetPoints = getMemoryTextParticlePoints({
        text: '是我的回忆',
        fontSize: targetFontSize,
        fontWeight: targetFontWeight,
        fontFamily: targetFontFamily,
        width: targetWidth,
        height: targetHeight,
        screenLeft: targetLeft,
        screenTop: targetTop,
        sampleRate: 4,
        maxPoints: 1500
    });

    if (!sourcePoints.length) {
        sourcePoints = [{ x: sourceLeft + sourceWidth / 2, y: sourceTop + sourceHeight / 2 }];
    }

    if (!targetPoints.length) {
        targetPoints = [{ x: window.innerWidth / 2, y: window.innerHeight / 2 }];
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: true });
    const dpr = Math.min(window.devicePixelRatio || 1, 1.7);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const colors = [
        'rgba(255,255,255,0.96)',
        'rgba(255,215,229,0.94)',
        'rgba(255,155,196,0.9)',
        'rgba(196,166,255,0.88)',
        'rgba(255,235,242,0.96)'
    ];
    const sprites = createMemoryParticleSprites(colors);

    canvas.className = 'memory-extraction-canvas';
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    document.body.appendChild(canvas);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const now = performance.now();
    const sourceCenterX = sourceLeft + sourceWidth / 2;
    const sourceCenterY = sourceTop + sourceHeight / 2;
    const particles = targetPoints.map((target, index) => {
        const source = sourcePoints[index % sourcePoints.length];
        const spread = Math.min(180, Math.hypot(target.x - source.x, target.y - source.y) * 0.22);
        const delay = Math.random() * 460 + ((source.x - sourceLeft) / Math.max(sourceWidth, 1)) * 180;
        return {
            startX: source.x,
            startY: source.y,
            targetX: target.x,
            targetY: target.y,
            control1X: source.x + (Math.random() - 0.5) * spread,
            control1Y: source.y - 90 - Math.random() * 170,
            control2X: target.x + (Math.random() - 0.5) * spread * 0.72,
            control2Y: target.y - 50 - Math.random() * 120,
            spawnTime: now + delay,
            travelDuration: 2100 + Math.random() * 760,
            holdDuration: 1700,
            leaveDuration: 900,
            wobbleAngle: Math.random() * Math.PI * 2,
            wobbleSpeed: 0.0012 + Math.random() * 0.0018,
            wobbleRadius: 0.35 + Math.random() * 1.2,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.055,
            size: 1.35 + Math.random() * 2.1,
            colorIndex: Math.floor(Math.random() * colors.length),
            x: sourceCenterX,
            y: sourceCenterY,
            done: false
        };
    });
    const totalDuration = 5000;
    let rafId = null;

    function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function cubicBezier(a, b, c, d, t) {
        const u = 1 - t;
        return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    }

    function render() {
        const time = performance.now();
        ctx.clearRect(0, 0, vw, vh);
        ctx.globalCompositeOperation = 'lighter';

        particles.forEach(particle => {
            const elapsed = time - particle.spawnTime;
            if (elapsed < 0 || particle.done) return;

            let alpha = 1;
            let size = particle.size;

            if (elapsed < particle.travelDuration) {
                const progress = easeInOutCubic(elapsed / particle.travelDuration);
                particle.x = cubicBezier(particle.startX, particle.control1X, particle.control2X, particle.targetX, progress);
                particle.y = cubicBezier(particle.startY, particle.control1Y, particle.control2Y, particle.targetY, progress);
                alpha = Math.min(1, elapsed / 420) * (0.78 + progress * 0.22);
                size = particle.size * (1.1 + progress * 0.35);
            } else if (elapsed < particle.travelDuration + particle.holdDuration) {
                const holdTime = elapsed - particle.travelDuration;
                particle.wobbleAngle += particle.wobbleSpeed * 16;
                particle.x = particle.targetX + Math.cos(particle.wobbleAngle) * particle.wobbleRadius;
                particle.y = particle.targetY + Math.sin(particle.wobbleAngle) * particle.wobbleRadius;
                alpha = 0.76 + 0.22 * Math.sin(holdTime * 0.003 + particle.wobbleAngle);
                size = particle.size * 1.25;
            } else if (elapsed < particle.travelDuration + particle.holdDuration + particle.leaveDuration) {
                const leaveProgress = (elapsed - particle.travelDuration - particle.holdDuration) / particle.leaveDuration;
                particle.y = particle.targetY - leaveProgress * 44;
                alpha = 1 - leaveProgress;
            } else {
                particle.done = true;
                return;
            }

            particle.rotation += particle.rotationSpeed;
            drawMemoryParticle(ctx, particle, Math.max(0, Math.min(1, alpha)), size, sprites);
        });

        ctx.globalCompositeOperation = 'source-over';

        if (particles.some(particle => !particle.done)) {
            rafId = requestAnimationFrame(render);
        } else {
            if (canvas.parentNode) {
                canvas.parentNode.removeChild(canvas);
            }
        }
    }

    if (clone) {
        setTimeout(() => {
            clone.classList.add('show');
        }, 2800);
    }

    setTimeout(() => {
        canvas.style.opacity = '0';
    }, 3900);

    setTimeout(() => {
        if (rafId) cancelAnimationFrame(rafId);
        if (canvas.parentNode) {
            canvas.parentNode.removeChild(canvas);
        }
    }, totalDuration + 450);

    render();
    return totalDuration;
}

function playMemoryExtractionFromFinalMessage() {
    const finalMessage = document.getElementById('finalMessage');
    const focusSpan = document.querySelector('.memory-source-focus');
    if (!finalMessage) {
        showMemoryArchivePage();
        return;
    }

    finalMessage.classList.add('memory-marking');
    const splitOverlay = createMemorySplitFocusOverlay();

    setTimeout(() => {
        finalMessage.classList.remove('memory-marking');
        finalMessage.classList.add('memory-extracting');
        const extractionSource = splitOverlay ? splitOverlay.getFocusSpan() : focusSpan;
        const rect = extractionSource ? extractionSource.getBoundingClientRect() : null;
        const clone = document.createElement('div');
        clone.className = 'memory-focus-clone';
        clone.textContent = '是我的回忆';

        if (rect) {
            clone.style.left = `${rect.left + rect.width / 2}px`;
            clone.style.top = `${rect.top + rect.height / 2}px`;
            clone.style.fontSize = `${Math.max(rect.height, 24)}px`;
            clone.style.letterSpacing = '1px';
        }

        document.body.appendChild(clone);

        requestAnimationFrame(() => {
            if (rect) {
                clone.style.left = '50%';
                clone.style.top = '50%';
                clone.style.fontSize = '';
                clone.style.letterSpacing = '';
            }
        });

        const extractionDuration = playSmoothMemoryTextExtraction(extractionSource, clone);

        if (splitOverlay) {
            setTimeout(() => {
                splitOverlay.remove();
            }, 900);
        }

        setTimeout(() => {
            showMemoryArchivePage();
        }, extractionDuration + 450);

        setTimeout(() => {
            clone.classList.add('exit');
        }, extractionDuration + 900);

        setTimeout(() => {
            if (clone.parentNode) {
                clone.parentNode.removeChild(clone);
            }
        }, extractionDuration + 2300);
    }, 5400);
}

function showMemoryArchivePage() {
    const finalMessage = document.getElementById('finalMessage');
    const goodnightPage = document.getElementById('goodnightPage');
    const endingAnimation = document.getElementById('endingAnimation');
    const memoryArchivePage = document.getElementById('memoryArchivePage');
    const gallery = document.getElementById('memoryArchiveGallery');
    const loader = document.getElementById('memoryArchiveLoader');
    if (!memoryArchivePage || !gallery) return;

    memoryArchiveFilesCache = getMemoryArchiveFiles();
    memoryArchiveLoadedCount = 0;
    memoryArchiveIsLoading = false;
    gallery.innerHTML = '';
    memoryArchivePage.scrollTop = 0;
    memoryArchivePage.classList.remove('extracting', 'gallery-ready');
    if (loader) loader.textContent = '继续下滑，回忆会慢慢出现';

    memoryArchivePage.style.display = 'flex';
    void memoryArchivePage.offsetWidth;
    memoryArchivePage.classList.add('show');

    setTimeout(() => {
        if (finalMessage) {
            finalMessage.style.display = 'none';
            finalMessage.classList.remove('memory-return', 'memory-marking', 'memory-extracting');
            setChoiceButtonsLocked(false);
            finalMessage.querySelectorAll('.memory-source-line').forEach(line => {
                line.classList.remove('memory-source-line');
            });
        }
        if (goodnightPage) {
            goodnightPage.style.display = 'none';
        }
        if (endingAnimation) {
            endingAnimation.classList.remove('active');
            endingAnimation.style.display = 'none';
            endingAnimation.style.zIndex = '';
        }
    }, 2000);

    memoryArchivePage.classList.add('extracting');

    setTimeout(() => {
        memoryArchivePage.classList.add('gallery-ready');
        loadMemoryArchiveBatch();
        memoryArchivePage.removeEventListener('scroll', handleMemoryArchiveScroll);
        memoryArchivePage.addEventListener('scroll', handleMemoryArchiveScroll, { passive: true });
    }, 3600);
}

// ==================== 最后一次见面的图片和视频 ====================
function showLastMeetPage() {
    const lastMeetPage = document.getElementById('lastMeetPage');
    if (!lastMeetPage) return;

    // 显示容器
    lastMeetPage.style.display = 'flex';
    // 强制重绘
    void lastMeetPage.offsetWidth;
    lastMeetPage.style.opacity = '1';

    // 延迟隐藏前面的所有容器，以防背景镂空
    setTimeout(() => {
        const finalMessage = document.getElementById('finalMessage');
        const endingAnimation = document.getElementById('endingAnimation');
        if (finalMessage) finalMessage.style.display = 'none';
        if (endingAnimation) endingAnimation.style.display = 'none';
    }, 1500);

    // 显示标题
    setTimeout(() => {
        const title = document.querySelector('.last-meet-title');
        if (title) title.classList.add('show');
    }, 500);

    // 准备媒体数据（提取出非日期命名的图片和视频）
    const mediaFiles = [
        "13bf8545f8f86acbe3e63faa2d2be46f.mp4",
        "1db2555dba91b6d7c1a736f24dc7e469.jpg",
        "2102235343c71587d2df634624aeed8b.jpg",
        "23543556f81de312fe58b5692454d462.jpg",
        "244e25f0aa537c064553b7ddfea7625b.mp4",
        "27d7bd02e0d1ffbe9148180cc6871383.jpg",
        "2c1e119a93b4be846df19f5477ee6bae.jpg",
        "34c73a5a279717c885234ef6d6fe7da3.jpg",
        "3a971b945ca4a99e73b8972c79227d9a.jpg",
        "461299c10bd068a98afbb117526da139.mp4",
        "5165188829482b4d2909a7a69835b236.jpg",
        "53060074a9044e3ab3db75a5f08ee7d6.mp4",
        "69ed6fcf81ee05e8f8afc259d9af1ff7.mp4",
        "6cd806008aa39849322610807a00a508.mp4",
        "6ce3ea06b2f10a41fa15f8a7705c0209.mp4",
        "6e57fe0490277a0227291ded6e029858.mp4",
        "6f62f576e9db161109e6cde88b451372.jpg",
        "79283bc6d0086005bb1dd54da4e10c96.mp4",
        "7a0e53e0842786e2013361f1804c49b6.mp4",
        "9fbd41c0b1253e5ed544435c5489cd56.jpg",
        "aa956c4f06813b29e6013aeeefe80bcd.jpg",
        "acff9ade1f587606f2a8de24601aaa62.mp4",
        "ad299ed8bd888f92802212a8f9b55a39.jpg",
        "ad640f9054b30a3343ad71ad8ef3a028.jpg",
        "ba14528c619d81f8eb208c6cbedf9d69.jpg",
        "bf92700ffc94568886bc24c2480b3f1a.jpg",
        "c8c8c8d5e7556bf9a511bc459c4e4e53.mp4",
        "dbe0bf797a5bbd70ae66b2db09c0a703.jpg",
        "dc28ccb895012dd1f7918c2074e9222e.jpg",
        "dfa24652d80aa451a36d26599eeef8b7.jpg",
        "ff5f1f7e8cbb56c693fdb31d0c9e6c8e.jpg"
    ];

    const gallery = document.getElementById('lastMeetGallery');
    if (!gallery) return;
    gallery.innerHTML = ''; // 清空
    lastMeetPage.classList.remove('fade-out');
    stopLastMeetVideoSound();
    if (lastMeetFinalTransitionTimer) {
        clearTimeout(lastMeetFinalTransitionTimer);
        lastMeetFinalTransitionTimer = null;
    }

    // 依次展开
    let delay = 1500;
    const mediaRevealInterval = 2000;
    mediaFiles.forEach((file, index) => {
        setTimeout(() => {
            let el;
            if (file.endsWith('.mp4')) {
                el = document.createElement('video');
                el.src = `img/${file}`;
                el.autoplay = true;
                el.loop = true;
                el.muted = true;
                el.playsInline = true;
                el.className = 'last-meet-item';
            } else {
                el = document.createElement('img');
                el.src = `img/${file}`;
                el.className = 'last-meet-item';
            }
            
            // 点击可放大预览（利用现有的 lightbox 逻辑）
            el.addEventListener('click', () => {
                if (window.openLightbox) {
                    window.openLightbox(el);
                } else {
                    const lightboxImage = document.getElementById('lightboxImage');
                    const lightboxVideo = document.getElementById('lightboxVideo');
                    const imageLightbox = document.getElementById('imageLightbox');
                    
                    if (!imageLightbox) return;
                    
                    if (file.endsWith('.mp4')) {
                        if (lightboxImage) lightboxImage.style.display = 'none';
                        if (lightboxVideo) {
                            lightboxVideo.src = `img/${file}`;
                            lightboxVideo.style.display = 'block';
                            lightboxVideo.play().catch(e => console.log(e));
                        }
                    } else {
                        if (lightboxVideo) lightboxVideo.style.display = 'none';
                        if (lightboxImage) {
                            lightboxImage.src = `img/${file}`;
                            lightboxImage.style.display = 'block';
                        }
                    }
                    imageLightbox.classList.add('show');
                }
            });

            gallery.appendChild(el);
            
            // 触发动画
            setTimeout(() => {
                el.classList.add('show');
                if (el instanceof HTMLVideoElement) {
                    playBriefLastMeetVideoSound(el);
                }
                // 自动滚动到最新元素
                el.scrollIntoView({ behavior: 'smooth', block: 'end' });
            }, 50);

        }, delay);
        delay += mediaRevealInterval; // 每 2 秒出现一张
    });

    lastMeetFinalTransitionTimer = setTimeout(() => {
        showConcertMemoryPage();
    }, delay + 1800);
}

// ==================== 爱心粒子效果 ====================
class HeartParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particlesCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.hearts = [];
        this.heartCount = 30;
        this.animationId = null;
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        this.createHearts();
        this.animate();
        this.setupClickHandler();
        this.setupScrollHandler();
    }

    setupClickHandler() {
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;

            // 检查是否点击到爱心
            this.hearts.forEach((heart, index) => {
                const distance = Math.sqrt(
                    Math.pow(clickX - heart.x, 2) +
                    Math.pow(clickY - heart.y, 2)
                );

                if (distance < heart.size * 2) {
                    // 创建爆炸效果
                    this.createExplosion(heart.x, heart.y, heart.color);
                    // 移除被点击的爱心
                    this.hearts.splice(index, 1);
                    // 创建新的爱心
                    this.hearts.push(this.createHeart());
                }
            });
        });
    }

    setupScrollHandler() {
        const loveMessage = document.getElementById('loveMessage');
        if (loveMessage) {
            loveMessage.addEventListener('scroll', () => {
                const scrollPercent = loveMessage.scrollTop / (loveMessage.scrollHeight - loveMessage.clientHeight);
                // 根据滚动位置调整爱心数量：30-60个
                const targetCount = Math.floor(30 + scrollPercent * 30);

                if (targetCount > this.hearts.length) {
                    // 增加爱心
                    for (let i = this.hearts.length; i < targetCount; i++) {
                        this.hearts.push(this.createHeart());
                    }
                } else if (targetCount < this.hearts.length) {
                    // 减少爱心
                    this.hearts = this.hearts.slice(0, targetCount);
                }
            });
        }
    }

    createExplosion(x, y, color) {
        // 创建8个小爱心向四周扩散
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const speed = 3;
            const particle = {
                x: x,
                y: y,
                size: 4,
                speedX: Math.cos(angle) * speed,
                speedY: Math.sin(angle) * speed,
                rotation: Math.random() * 360,
                rotationSpeed: Math.random() * 10 - 5,
                opacity: 1,
                color: color,
                life: 30 // 帧数
            };

            this.animateExplosion(particle);
        }
    }

    animateExplosion(particle) {
        const animate = () => {
            if (particle.life <= 0) return;

            particle.x += particle.speedX;
            particle.y += particle.speedY;
            particle.rotation += particle.rotationSpeed;
            particle.opacity -= 0.033;
            particle.life--;

            // 绘制爆炸粒子
            this.ctx.save();
            this.ctx.translate(particle.x, particle.y);
            this.ctx.rotate((particle.rotation * Math.PI) / 180);
            this.ctx.globalAlpha = particle.opacity;

            const size = particle.size;
            this.ctx.beginPath();
            this.ctx.moveTo(0, size * 0.25);
            this.ctx.bezierCurveTo(0, 0, -size * 0.5, 0, -size * 0.5, size * 0.35);
            this.ctx.bezierCurveTo(-size * 0.5, size * 0.55, -size * 0.3, size * 0.7, 0, size);
            this.ctx.bezierCurveTo(size * 0.3, size * 0.7, size * 0.5, size * 0.55, size * 0.5, size * 0.35);
            this.ctx.bezierCurveTo(size * 0.5, 0, 0, 0, 0, size * 0.25);
            this.ctx.fillStyle = particle.color;
            this.ctx.fill();

            this.ctx.restore();

            if (particle.life > 0) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createHearts() {
        for (let i = 0; i < this.heartCount; i++) {
            this.hearts.push(this.createHeart());
        }
    }

    createHeart() {
        // 随机选择颜色：白色、粉色、红色
        const colors = [
            'rgba(255, 255, 255, 0.9)',      // 白色
            'rgba(255, 182, 193, 0.9)',      // 浅粉色
            'rgba(255, 105, 180, 0.9)',      // 深粉色
            'rgba(255, 20, 147, 0.9)'        // 深红色
        ];

        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height - this.canvas.height,
            size: Math.random() * 8 + 6,
            speedX: Math.random() * 1 - 0.5,
            speedY: Math.random() * 1 + 0.5,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 2 - 1,
            opacity: Math.random() * 0.6 + 0.4,
            color: colors[Math.floor(Math.random() * colors.length)]
        };
    }

    drawHeart(heart) {
        this.ctx.save();
        this.ctx.translate(heart.x, heart.y);
        this.ctx.rotate((heart.rotation * Math.PI) / 180);
        this.ctx.globalAlpha = heart.opacity;

        const size = heart.size;

        // 绘制标准爱心形状
        this.ctx.beginPath();
        this.ctx.moveTo(0, size * 0.25);

        // 左上曲线
        this.ctx.bezierCurveTo(
            0, 0,
            -size * 0.5, 0,
            -size * 0.5, size * 0.35
        );
        this.ctx.bezierCurveTo(
            -size * 0.5, size * 0.55,
            -size * 0.3, size * 0.7,
            0, size
        );

        // 右上曲线
        this.ctx.bezierCurveTo(
            size * 0.3, size * 0.7,
            size * 0.5, size * 0.55,
            size * 0.5, size * 0.35
        );
        this.ctx.bezierCurveTo(
            size * 0.5, 0,
            0, 0,
            0, size * 0.25
        );

        // 使用爱心的颜色
        this.ctx.fillStyle = heart.color;
        this.ctx.fill();

        this.ctx.restore();
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.hearts.forEach((heart) => {
            heart.rotation += heart.rotationSpeed;
            heart.x += heart.speedX;
            heart.y += heart.speedY;

            if (heart.y > this.canvas.height + 20) {
                Object.assign(heart, this.createHeart());
                heart.y = -20;
                heart.x = Math.random() * this.canvas.width;
            }

            if (heart.x > this.canvas.width + 20) {
                heart.x = -20;
            } else if (heart.x < -20) {
                heart.x = this.canvas.width + 20;
            }

            this.drawHeart(heart);
        });

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

let heartParticleSystem = null;

function startHeartParticles() {
    console.log('启动爱心粒子效果...');

    // 获取canvas
    const canvas = document.getElementById('particlesCanvas');
    if (!canvas) {
        console.error('找不到particlesCanvas');
        return;
    }

    // 提高canvas的z-index，确保在love-message之上
    canvas.style.zIndex = '3001';

    // 停止樱花效果
    if (window.sakuraSystemInstance) {
        console.log('停止樱花效果');
        window.sakuraSystemInstance.stop();
        window.sakuraSystemInstance = null;
    }

    // 启动爱心粒子效果
    if (!heartParticleSystem) {
        console.log('创建爱心粒子系统');
        heartParticleSystem = new HeartParticleSystem();
    }
}


// ==================== 爱心页面滑动媒体效果 ====================
const mediaFiles = [
    'img/2022.4.15.jpg', 'img/2022.4.15 2.jpg', 'img/2022.4.15 3.jpg', 'img/2022.4.15 4.jpg',
    'img/2022.11.20.jpg', 'img/2022.11.20 2.jpg', 'img/2023.4.15.jpg', 'img/2023.4.15 2.jpg',
    'img/2023.5.19.jpg', 'img/2023.5.19 2.jpg', 'img/2023.6.20.jpg', 'img/2023.6.20 2.jpg',
    'img/2023.11.1.jpg', 'img/2023.11.1 2.jpg', 'img/2024.3.10.jpg', 'img/2024.3.10 2.jpg',
    'img/2024.9.12.jpg', 'img/2024.9.12 2.jpg', 'img/2024.11.12.jpg', 'img/2024.11.12 2.jpg',
    'img/2022.4.1.mp4', 'img/2022.11.20 1.mp4', 'img/2023.4.15 1.mp4', 'img/2024.3.10.mp4',
    'img/2024.4.15.mp4', 'img/2025.4.15.mp4', 'img/2025.5.18.mp4'
];

function createSlidingMedia() {
    const leftContainer = document.getElementById('loveMediaLeft');
    const rightContainer = document.getElementById('loveMediaRight');

    if (!leftContainer || !rightContainer) return;

    // 随机选择一些媒体文件
    const shuffled = [...mediaFiles].sort(() => Math.random() - 0.5);
    const leftMedia = shuffled.slice(0, 8);
    const rightMedia = shuffled.slice(8, 16);

    // 创建左侧媒体
    leftMedia.forEach((file, index) => {
        createMediaItem(file, leftContainer, index, 'left');
    });

    // 创建右侧媒体
    rightMedia.forEach((file, index) => {
        createMediaItem(file, rightContainer, index, 'right');
    });
}

function createMediaItem(file, container, index, side) {
    const item = document.createElement('div');
    item.className = 'love-media-item';

    const isVideo = file.endsWith('.mp4');
    const startY = Math.random() * window.innerHeight;
    const speed = 30 + Math.random() * 40; // 30-70秒
    const delay = index * 2; // 每个延迟2秒

    item.style.top = startY + 'px';

    if (isVideo) {
        const video = document.createElement('video');
        video.src = file;
        video.muted = true;
        video.loop = true;
        video.autoplay = true;
        video.playsInline = true;
        item.appendChild(video);
    } else {
        const img = document.createElement('img');
        img.src = file;
        img.alt = 'Memory';
        item.appendChild(img);
    }

    container.appendChild(item);

    // 动画
    setTimeout(() => {
        animateMedia(item, side, speed);
    }, delay * 1000);
}

function animateMedia(item, side, speed) {
    const containerHeight = window.innerHeight;
    const itemHeight = 200; // 估计高度
    let currentY = parseFloat(item.style.top);

    function animate() {
        if (side === 'left') {
            currentY += 1;
        } else {
            currentY -= 1;
        }

        // 循环
        if (side === 'left' && currentY > containerHeight + itemHeight) {
            currentY = -itemHeight;
        } else if (side === 'right' && currentY < -itemHeight) {
            currentY = containerHeight + itemHeight;
        }

        item.style.top = currentY + 'px';
        requestAnimationFrame(animate);
    }

    animate();
}



// ==================== 爱心页面照片墙效果 ====================
const allMediaFiles = [
    'img/2020.3.31.jpg', 'img/2022.3.30.jpg', 'img/2022.4.1.mp4', 'img/2022.4.8.jpg',
    'img/2022.4.11.jpg', 'img/2022.4.14 1.jpg', 'img/2022.4.14 2.jpg', 'img/2022.4.14 3.jpg',
    'img/2022.4.15.jpg', 'img/2022.4.15 2.jpg', 'img/2022.4.15 3.jpg', 'img/2022.4.15 4.jpg',
    'img/2022.4.17.jpg', 'img/2022.4.17 1.jpg', 'img/2022.4.17 2.jpg',
    'img/2022.4.21.mp4', 'img/2022.4.21 1.mp4', 'img/2022.4.21 2.jpg', 'img/2022.4.22.jpg',
    'img/2022.5.22.jpg', 'img/2022.5.22 1.jpg', 'img/2022.5.22 2.jpg', 'img/2022.5.24.jpg',
    'img/2022.7.1.jpg', 'img/2022.7.1 2.jpg', 'img/2022.8.21.jpg', 'img/2022.8.21 1.jpg',
    'img/2022.8.21 2.jpg', 'img/2022.8.21 3.jpg', 'img/2022.8.21 4.jpg', 'img/2022.9.1.jpg',
    'img/2022.11.3.jpg', 'img/2022.11.3 1.jpg', 'img/2022.11.3 4.jpg', 'img/2022.11.3 5.jpg',
    'img/2022.11.3 6.jpg', 'img/2022.11.3 7.jpg', 'img/2022.11.3 8.jpg',
    'img/2022.11.20.jpg', 'img/2022.11.20 1.mp4', 'img/2022.11.20 2.jpg',
    'img/2023.1.1.jpg', 'img/2023.1.1 2.jpg', 'img/2023.1.18.jpg',
    'img/2023.4.15.jpg', 'img/2023.4.15 1.mp4', 'img/2023.4.15 2.jpg',
    'img/2023.4.21.jpg', 'img/2023.4.21 1.jpg', 'img/2023.4.21 2.jpg', 'img/2023.4.21 3.jpg',
    'img/2023.5.9.jpg', 'img/2023.5.9 1.jpg', 'img/2023.5.9 2.jpg', 'img/2023.5.9 3.jpg',
    'img/2023.5.19.jpg', 'img/2023.5.19 1.jpg', 'img/2023.5.19 2.jpg', 'img/2023.5.19 3.jpg',
    'img/2023.6.20.jpg', 'img/2023.6.20 1.jpg', 'img/2023.6.20 2.jpg', 'img/2023.6.20 3.jpg',
    'img/2023.6.20 4.jpg', 'img/2023.6.20 5.jpg', 'img/2023.6.20 6.jpg',
    'img/2023.7.2.jpg', 'img/2023.7.2.mp4', 'img/2023.7.2 1.jpg', 'img/2023.7.2 2.jpg',
    'img/2023.7.2 3.jpg', 'img/2023.7.2 4.jpg', 'img/2023.7.18.jpg', 'img/2023.7.18 1.jpg', 'img/2023.7.18 2.jpg',
    'img/2023.9.7.jpg', 'img/2023.9.7 1.jpg', 'img/2023.9.7 2.jpg', 'img/2023.9.14.jpg', 'img/2023.9.14 1.jpg',
    'img/2023.9.25.jpg', 'img/2023.9.25 1.jpg', 'img/2023.10.7.jpg',
    'img/2023.10.11.jpg', 'img/2023.10.11 1.jpg', 'img/2023.10.11 2.jpg', 'img/2023.10.11 3.jpg',
    'img/2023.11.1.jpg', 'img/2023.11.1 1.jpg', 'img/2023.11.1 2.jpg', 'img/2023.11.1 3.jpg',
    'img/2023.11.1 4.jpg', 'img/2023.11.1 5.jpg', 'img/2023.11.21.jpg',
    'img/2023.11.27.jpg', 'img/2023.11.27 1.jpg', 'img/2023.11.27 2.jpg', 'img/2023.11.27 3.jpg',
    'img/2023.11.27 4.jpg', 'img/2023.11.27 5.jpg',
    'img/2023.12.28.jpg', 'img/2023.12.28 1.jpg', 'img/2023.12.28 2.jpg', 'img/2023.12.28 3.jpg', 'img/2023.12.28 4.jpg',
    'img/2024.1.2.jpg', 'img/2024.1.2 1.jpg', 'img/2024.1.2 2.jpg', 'img/2024.1.2 3.jpg', 'img/2024.1.2 4.jpg',
    'img/2024.1.6.jpg', 'img/2024.1.6 1.jpg', 'img/2024.1.6 2.jpg', 'img/2024.1.6 3.jpg', 'img/2024.1.6 4.jpg',
    'img/2024.1.26.jpg', 'img/2024.3.10.jpg', 'img/2024.3.10.mp4', 'img/2024.3.10 1.jpg', 'img/2024.3.10 2.jpg',
    'img/2024.3.14.jpg', 'img/2024.3.14 1.jpg', 'img/2024.3.14 2.jpg', 'img/2024.3.14 3.jpg',
    'img/2024.3.17.mp4', 'img/2024.3.26.jpg', 'img/2024.3.26 1.jpg',
    'img/2024.4.3.jpg', 'img/2024.4.3 1.jpg', 'img/2024.4.15.mp4',
    'img/2024.5.16.jpg', 'img/2024.5.16 1.jpg', 'img/2024.5.16 2.jpg',
    'img/2024.6.15.jpg', 'img/2024.6.23.jpg', 'img/2024.6.27.jpg',
    'img/2024.7.2.jpg', 'img/2024.7.2 1.jpg', 'img/2024.7.2 2.jpg',
    'img/2024.7.24.jpg', 'img/2024.7.24 1.jpg', 'img/2024.7.24 2.jpg',
    'img/2024.8.8.jpg', 'img/2024.8.8 1.jpg',
    'img/2024.8.26.jpg', 'img/2024.8.26 1.jpg', 'img/2024.8.26 2.jpg', 'img/2024.8.26 3.jpg', 'img/2024.8.26 4.jpg',
    'img/2024.8.28.jpg', 'img/2024.8.28 1.jpg', 'img/2024.8.28 2.jpg',
    'img/2024.8.29.jpg', 'img/2024.8.29 1.jpg',
    'img/2024.9.6.jpg', 'img/2024.9.6 1.jpg', 'img/2024.9.6 2.jpg',
    'img/2024.9.7.jpg', 'img/2024.9.7 1.jpg', 'img/2024.9.7 2.jpg', 'img/2024.9.7 3.jpg',
    'img/2024.9.8.jpg', 'img/2024.9.8 1.jpg', 'img/2024.9.8 2.jpg',
    'img/2024.9.12.jpg', 'img/2024.9.12 1.jpg', 'img/2024.9.12 2.jpg', 'img/2024.9.12 3.jpg',
    'img/2024.9.12 4.jpg', 'img/2024.9.12 5.jpg',
    'img/2024.9.28.jpg', 'img/2024.9.28 1.jpg',
    'img/2024.9.30.jpg', 'img/2024.9.30 1.jpg', 'img/2024.9.30 2.jpg', 'img/2024.9.30 3.jpg',
    'img/2024.10.1.jpg', 'img/2024.10.7 1.jpg', 'img/2024.10.7 2.jpg', 'img/2024.10.7 3.jpg',
    'img/2024.10.7 4.jpg', 'img/2024.10.7 5.jpg', 'img/2024.10.19.jpg',
    'img/2024.11.12.jpg', 'img/2024.11.12 1.jpg', 'img/2024.11.12 2.jpg', 'img/2024.11.12 3.jpg',
    'img/2024.11.12 4.jpg', 'img/2024.11.12 5.jpg',
    'img/2024.12.2.jpg', 'img/2024.12.2 1.jpg', 'img/2024.12.2 2.jpg', 'img/2024.12.2 3.jpg',
    'img/2024.12.2 4.jpg', 'img/2024.12.2 5.jpg',
    'img/2025.1.1.jpg', 'img/2025.1.1 1.jpg', 'img/2025.1.1 2.jpg',
    'img/2025.1.8.jpg', 'img/2025.1.9.jpg', 'img/2025.1.27.jpg',
    'img/2025.4.15.jpg', 'img/2025.4.15.mp4',
    'img/2025.5.18.jpg', 'img/2025.5.18.mp4', 'img/2025.5.18 1.jpg', 'img/2025.5.18 2.jpg',
    'img/2025.5.18 3.jpg', 'img/2025.5.18 4.jpg', 'img/2025.5.18 5.jpg'
];

function createSlidingMedia() {
    const wallContainer = document.getElementById('loveMediaWall');

    if (!wallContainer) return;

    // 随机打乱所有媒体文件
    const shuffled = [...allMediaFiles].sort(() => Math.random() - 0.5);

    // 创建照片墙，逐个淡入
    shuffled.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'love-media-item';
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';

        const isVideo = file.endsWith('.mp4');

        // 从文件名提取日期
        const dateMatch = file.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/);
        let dateLabel = '';
        if (dateMatch) {
            const year = dateMatch[1];
            const month = dateMatch[2].padStart(2, '0');
            const day = dateMatch[3].padStart(2, '0');
            dateLabel = `${year}.${month}.${day}`;
        }

        if (isVideo) {
            const video = document.createElement('video');
            video.src = file;
            video.muted = true;
            video.loop = true;
            video.controls = true;
            video.playsInline = true;
            item.appendChild(video);

            // 视频点击放大（点击非控制区域）
            item.addEventListener('click', (e) => {
                if (e.target === item) {
                    openLightbox(file, true);
                }
            });
        } else {
            const img = document.createElement('img');
            img.src = file;
            img.alt = 'Memory';
            img.loading = 'lazy';
            item.appendChild(img);

            // 图片点击放大
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                console.log('图片被点击:', file);
                openLightbox(file, false);
            });
        }

        // 添加日期标签
        if (dateLabel) {
            const label = document.createElement('div');
            label.className = 'polaroid-date';
            label.textContent = dateLabel;
            item.appendChild(label);
        }

        wallContainer.appendChild(item);

        // 标记为未加载
        item.dataset.loaded = 'false';
    });

    // 使用Intersection Observer监听照片进入可视区域
    setupLazyLoadObserver();
}

// 设置懒加载观察器
function setupLazyLoadObserver() {
    const wallContainer = document.getElementById('loveMediaWall');
    if (!wallContainer) return;

    const options = {
        root: document.getElementById('loveMessage'),
        rootMargin: '200px', // 提前200px开始加载
        threshold: 0.01
    };

    let loadQueue = []; // 加载队列
    let isLoading = false; // 是否正在加载

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const item = entry.target;

                // 如果还未加载且不在队列中，加入队列
                if (item.dataset.loaded === 'false' && !loadQueue.includes(item)) {
                    loadQueue.push(item);
                    processLoadQueue();
                }
            }
        });
    }, options);

    // 处理加载队列，一张一张加载
    function processLoadQueue() {
        if (isLoading || loadQueue.length === 0) return;

        isLoading = true;
        const item = loadQueue.shift();

        // 淡入显示
        item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
        item.dataset.loaded = 'true';

        // 停止观察
        observer.unobserve(item);

        // 延迟150ms后加载下一张
        setTimeout(() => {
            isLoading = false;
            processLoadQueue();
        }, 150);
    }

    // 观察所有照片项
    const items = wallContainer.querySelectorAll('.love-media-item');
    items.forEach(item => observer.observe(item));
}

// 打开lightbox查看大图/视频
function openLightbox(src, isVideo) {
    console.log('打开lightbox:', src, '是否为视频:', isVideo);

    // 使用现有的lightbox系统
    if (window.lightbox) {
        if (isVideo) {
            window.lightbox.openVideo(src);
        } else {
            window.lightbox.open(src);
        }
    } else {
        console.error('lightbox系统未加载');
    }
}


// ==================== 创建四周的拍立得装饰 ====================
function createPolaroidDecoration() {
    const container = document.getElementById('polaroidDecoration');
    if (!container) return;

    // 随机选择12张照片
    const selectedPhotos = [...allMediaFiles]
        .filter(file => file.endsWith('.jpg'))
        .sort(() => Math.random() - 0.5)
        .slice(0, 12);

    selectedPhotos.forEach((photo, index) => {
        const polaroid = document.createElement('div');
        polaroid.className = 'polaroid-photo';

        // 初始状态：不可见
        polaroid.style.opacity = '0';
        polaroid.style.transform = 'scale(0.8) translateY(20px)';

        const img = document.createElement('img');
        img.src = photo;
        img.alt = 'Memory';
        img.loading = 'lazy';
        polaroid.appendChild(img);

        // 从文件名提取日期并添加标签
        const dateMatch = photo.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/);
        if (dateMatch) {
            const year = dateMatch[1];
            const month = dateMatch[2].padStart(2, '0');
            const day = dateMatch[3].padStart(2, '0');
            const dateLabel = `${year}.${month}.${day}`;

            const label = document.createElement('div');
            label.className = 'polaroid-date-small';
            label.textContent = dateLabel;
            polaroid.appendChild(label);
        }

        container.appendChild(polaroid);

        // 逐张淡入，每张延迟200ms
        setTimeout(() => {
            polaroid.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
            polaroid.style.opacity = '1';
            polaroid.style.transform = 'scale(1) translateY(0)';
        }, index * 200);
    });
}


// ==================== 文字逐个淡入动画 ====================
function animateText() {
    const loveText = document.getElementById('loveText');
    const giftText = document.getElementById('giftText');

    if (!loveText || !giftText) return;

    // 第一行文字："书包里有惊喜！！！"
    const text1 = '书包里有惊喜！！！';
    const chars1 = text1.split('');

    chars1.forEach((char, index) => {
        setTimeout(() => {
            const span = document.createElement('span');
            span.textContent = char;
            span.style.opacity = '0';
            span.style.display = 'inline-block';
            span.style.animation = 'charFadeIn 0.5s ease forwards';
            loveText.appendChild(span);
        }, index * 200);
    });

    // 第二行文字："下划有照片墙哟"
    const text2 = '下划有照片墙哟';
    const chars2 = text2.split('');

    setTimeout(() => {
        chars2.forEach((char, index) => {
            setTimeout(() => {
                const span = document.createElement('span');
                span.textContent = char;
                span.style.opacity = '0';
                span.style.display = 'inline-block';
                span.style.animation = 'charFadeIn 0.5s ease forwards';
                giftText.appendChild(span);
            }, index * 100);
        });
    }, chars1.length * 200 + 300);
}


// ==================== 页面加载与状态恢复（无滚动位置） ====================
window.addEventListener('load', () => {
    const shouldShowLoveMessage = sessionStorage.getItem('showLoveMessage');
    if (shouldShowLoveMessage === 'true') {
        const loveMessage = document.getElementById('loveMessage');
        if (loveMessage) {
            loveMessage.classList.add('show');
            startHeartParticles();
            animateText();
            createPolaroidDecoration();
            setTimeout(() => {
                createSlidingMedia();
            }, 1000);
        }
    }
});

// 页面卸载前保存love-message显示状态（不保存滚动位置）
window.addEventListener('beforeunload', () => {
    const loveMessage = document.getElementById('loveMessage');
    if (loveMessage && loveMessage.classList.contains('show')) {
        sessionStorage.setItem('showLoveMessage', 'true');
    }
});
