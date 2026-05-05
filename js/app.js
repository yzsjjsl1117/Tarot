// 应用状态
let currentMode = 'single'; // 'single' 或 'three'
let drawnCards = [];
let isDrawing = false;
let cardsReady = false;
let hasDrawn = false; // 是否已经占卜过
let shouldCancelAnimation = false; // 用于中断正在进行的动画

// DOM 元素
const modeTabs = document.querySelectorAll('.mode-tab');
const drawBtn = document.getElementById('drawBtn');
const divinationContainer = document.getElementById('divinationContainer');
const singleCardLayout = document.getElementById('singleCardLayout');
const threeCardLayout = document.getElementById('threeCardLayout');
const cardsDisplay = document.getElementById('cardsDisplay');
const resultSection = document.getElementById('resultSection');
const subtitle = document.getElementById('subtitle');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    showCardBacks(); // 初始显示牌背
});

// 设置事件监听器
function setupEventListeners() {
    // 模式选择标签
    modeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            modeTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentMode = tab.dataset.mode;
            showCardBacks(); // 切换模式时显示对应数量的牌背
        });
    });

    // 抽牌按钮
    drawBtn.addEventListener('click', handleDraw);
}

// 显示牌背（居中显示）
function showCardBacks() {
    // 中断正在进行的动画
    shouldCancelAnimation = true;

    // 清空抽牌数据
    drawnCards = [];
    hasDrawn = false;
    isDrawing = false; // 重置占卜进行状态

    // 重置按钮
    drawBtn.querySelector('.btn-text').textContent = '开始占卜';
    drawBtn.disabled = false;
    cardsReady = false;

    // 重置副标题为默认文本
    subtitle.textContent = '探索命运的奥秘，聆听内心的声音';

    // 隐藏布局容器
    singleCardLayout.style.display = 'none';
    threeCardLayout.style.display = 'none';

    // 清空布局容器中的内容
    cardsDisplay.innerHTML = '';
    resultSection.innerHTML = '';
    threeCardLayout.innerHTML = '';

    // 移除旧的居中容器（如果存在）
    const oldCentered = document.getElementById('cardsCentered');
    if (oldCentered) {
        oldCentered.remove();
    }

    // 显示容器
    divinationContainer.style.display = 'block';

    const cardCount = currentMode === 'single' ? 1 : 3;

    // 创建居中的卡牌容器
    const centeredContainer = document.createElement('div');
    centeredContainer.className = 'cards-centered';
    centeredContainer.id = 'cardsCentered';

    for (let i = 0; i < cardCount; i++) {
        const wrapper = document.createElement('div');
        wrapper.className = 'card-wrapper';
        wrapper.dataset.index = i;

        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = i;

        // 卡背
        const cardBack = document.createElement('div');
        cardBack.className = 'card-face card-back';
        const backImg = document.createElement('img');
        backImg.src = 'source/卡背.jpg';
        backImg.alt = '卡背';
        cardBack.appendChild(backImg);

        // 卡面（暂时为空）
        const cardFront = document.createElement('div');
        cardFront.className = 'card-face card-front';

        card.appendChild(cardBack);
        card.appendChild(cardFront);
        wrapper.appendChild(card);
        centeredContainer.appendChild(wrapper);
    }

    // 将居中容器添加到主容器
    divinationContainer.appendChild(centeredContainer);

    cardsReady = true;
}

// 更新副标题（从左往右覆写特效）
async function updateSubtitle(newText) {
    const currentText = subtitle.textContent;
    const maxLength = Math.max(currentText.length, newText.length);

    // 逐字符覆写
    for (let i = 0; i <= maxLength; i++) {
        if (shouldCancelAnimation) return;

        const displayText = newText.substring(0, i) + currentText.substring(i);
        subtitle.textContent = displayText;
        await sleep(30); // 每个字符30ms的延迟
    }

    // 确保最终文本正确
    subtitle.textContent = newText;
}

// 处理抽牌
async function handleDraw() {
    console.log('handleDraw called - isDrawing:', isDrawing, 'cardsReady:', cardsReady, 'hasDrawn:', hasDrawn, 'currentMode:', currentMode);

    if (isDrawing || !cardsReady) {
        console.log('Blocked: isDrawing or not cardsReady');
        return;
    }

    isDrawing = true;
    shouldCancelAnimation = false; // 重置中断标志
    drawBtn.disabled = true;

    // 根据模式抽牌
    const cardCount = currentMode === 'single' ? 1 : 3;
    drawnCards = drawCards(cardCount);

    console.log('Drew cards:', drawnCards.length);

    // 立即开始更新副标题（不等待动画完成）
    if (currentMode === 'single') {
        updateSubtitle(drawnCards[0].card.motto);
        await performSingleCardDivination();
    } else {
        updateSubtitle(drawnCards[1].card.motto); // 三张牌模式使用中间牌
        await performThreeCardDivination();
    }

    // 更新按钮文本为"重新占卜"
    drawBtn.querySelector('.btn-text').textContent = '重新占卜';
    drawBtn.disabled = false;
    hasDrawn = true;
    isDrawing = false;

    console.log('handleDraw completed');
}

// 执行单张牌占卜
async function performSingleCardDivination() {
    if (!hasDrawn) {
        // 首次占卜：从中央移动到左侧
        const centeredContainer = document.getElementById('cardsCentered');
        if (!centeredContainer) {
            console.error('centeredContainer not found');
            return;
        }

        const cardWrapper = centeredContainer.querySelector('.card-wrapper');
        if (!cardWrapper) {
            console.error('cardWrapper not found');
            return;
        }

        const card = cardWrapper.querySelector('.card');
        const cardFront = card.querySelector('.card-front');

        // 填充卡面内容
        const cardData = drawnCards[0];
        cardFront.innerHTML = '';
        cardFront.className = `card-face card-front ${cardData.reversed ? 'reversed' : ''}`;
        const img = document.createElement('img');
        img.src = `source/${cardData.card.filename}`;
        img.alt = cardData.card.name;
        cardFront.appendChild(img);

        // 准备目标布局
        singleCardLayout.style.display = 'flex';

        // 禁用所有动画，准备手动控制
        cardWrapper.style.animation = 'none';
        cardWrapper.style.transition = 'none';

        // 获取卡牌在原始位置的坐标
        const startRect = cardWrapper.getBoundingClientRect();
        console.log('Start position:', startRect);

        // 移动卡牌到目标位置
        cardsDisplay.appendChild(cardWrapper);
        centeredContainer.remove();

        // 获取卡牌在目标位置的坐标
        const endRect = cardWrapper.getBoundingClientRect();
        console.log('End position:', endRect);

        // 计算偏移量
        const deltaX = startRect.left - endRect.left;
        const deltaY = startRect.top - endRect.top;
        console.log('Delta:', deltaX, deltaY);

        // 设置初始位置（使用transform将卡牌移回原始位置）
        cardWrapper.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        cardWrapper.style.transition = 'none';
        console.log('Initial transform set:', cardWrapper.style.transform);

        // 强制浏览器重排
        cardWrapper.offsetHeight;

        // 使用requestAnimationFrame确保初始状态已应用
        await new Promise(resolve => requestAnimationFrame(resolve));

        // 启用过渡动画并移动到目标位置
        cardWrapper.style.transition = 'transform 0.8s ease-out';
        console.log('Transition enabled');

        // 再次使用requestAnimationFrame确保transition已设置
        await new Promise(resolve => requestAnimationFrame(resolve));

        cardWrapper.style.transform = 'translate(0, 0)';
        console.log('Final transform set:', cardWrapper.style.transform);

        // 等待动画完成
        await sleep(800);

        // 检查是否需要中断
        if (shouldCancelAnimation) {
            console.log('Animation cancelled after move');
            return;
        }

        // 清理样式
        cardWrapper.style.transform = '';
        cardWrapper.style.transition = '';
        console.log('Animation complete');

        // 等待动画完成后翻转卡牌
        await sleep(200);

        // 检查是否需要中断
        if (shouldCancelAnimation) {
            console.log('Animation cancelled before flip');
            return;
        }

        card.classList.add('flipped');

        // 检查是否为彩蛋牌，添加特效
        if (cardData.card.isEasterEgg) {
            await sleep(300); // 等待翻牌动画进行一半
            cardWrapper.classList.add('easter-egg-effect');
            card.classList.add('easter-egg-glow');

            // 1.5秒后移除波纹效果（保留光晕）
            setTimeout(() => {
                cardWrapper.classList.remove('easter-egg-effect');
            }, 1500);
        }

        // 显示结果
        await sleep(800);

        // 检查是否需要中断
        if (shouldCancelAnimation) {
            console.log('Animation cancelled before display result');
            return;
        }

        displayResultsSingle(drawnCards);

    } else {
        // 重新占卜：直接翻转
        const cardWrapper = cardsDisplay.querySelector('.card-wrapper');
        const card = cardWrapper.querySelector('.card');
        const cardFront = card.querySelector('.card-front');

        // 清除之前的彩蛋特效
        cardWrapper.classList.remove('easter-egg-effect');
        card.classList.remove('easter-egg-glow');

        // 翻回牌背
        card.classList.remove('flipped');

        // 在翻转动画进行时更新卡面内容
        await sleep(400);
        cardFront.innerHTML = '';
        cardFront.className = `card-face card-front ${drawnCards[0].reversed ? 'reversed' : ''}`;
        const img = document.createElement('img');
        img.src = `source/${drawnCards[0].card.filename}`;
        img.alt = drawnCards[0].card.name;
        cardFront.appendChild(img);

        // 翻到新牌面
        await sleep(400);
        card.classList.add('flipped');

        // 检查是否为彩蛋牌，添加特效
        if (drawnCards[0].card.isEasterEgg) {
            await sleep(300); // 等待翻牌动画进行一半
            cardWrapper.classList.add('easter-egg-effect');
            card.classList.add('easter-egg-glow');

            // 1.5秒后移除波纹效果（保留光晕）
            setTimeout(() => {
                cardWrapper.classList.remove('easter-egg-effect');
            }, 1500);
        }

        // 显示结果
        await sleep(800);
        displayResultsSingle(drawnCards);
    }
}

// 执行三张牌占卜
async function performThreeCardDivination() {
    const positions = ['过去', '现在', '未来'];

    if (!hasDrawn) {
        // 首次占卜：先移动所有卡牌，再依次翻开
        const centeredContainer = document.getElementById('cardsCentered');
        const centeredWrappers = Array.from(centeredContainer.querySelectorAll('.card-wrapper'));

        // 准备目标布局
        threeCardLayout.style.display = 'block';
        threeCardLayout.innerHTML = '';

        // 创建三行
        for (let i = 0; i < 3; i++) {
            const row = document.createElement('div');
            row.className = 'three-card-row';

            const cardContainer = document.createElement('div');
            cardContainer.className = 'row-card-container';

            const resultContainer = document.createElement('div');
            resultContainer.className = 'row-result-container';

            row.appendChild(cardContainer);
            row.appendChild(resultContainer);
            threeCardLayout.appendChild(row);
        }

        await sleep(50);

        // 第一阶段：同时移动所有卡牌到目标位置
        // 先准备所有卡牌的内容和位置信息
        const moveData = [];
        for (let i = 0; i < 3; i++) {
            const wrapper = centeredWrappers[i];
            const card = wrapper.querySelector('.card');
            const cardFront = card.querySelector('.card-front');

            // 禁用所有动画，准备手动控制
            wrapper.style.animation = 'none';
            wrapper.style.transition = 'none';

            // 填充卡面内容
            const cardData = drawnCards[i];
            if (!cardData) {
                console.error('cardData is undefined at index', i, 'drawnCards:', drawnCards);
                continue;
            }
            cardFront.innerHTML = '';
            cardFront.className = `card-face card-front ${cardData.reversed ? 'reversed' : ''}`;
            const img = document.createElement('img');
            img.src = `source/${cardData.card.filename}`;
            img.alt = cardData.card.name;
            cardFront.appendChild(img);

            // 获取起始位置
            const startRect = wrapper.getBoundingClientRect();

            // 获取目标位置
            const targetRow = threeCardLayout.children[i];
            const targetContainer = targetRow.querySelector('.row-card-container');

            moveData.push({
                wrapper,
                startRect,
                targetContainer
            });
        }

        // 检查是否需要中断
        if (shouldCancelAnimation) {
            console.log('Animation cancelled during card movement preparation');
            return;
        }

        // 移动所有卡牌到目标位置并计算偏移量
        for (let i = 0; i < 3; i++) {
            const { wrapper, startRect, targetContainer } = moveData[i];

            // 将卡牌移到目标位置
            targetContainer.appendChild(wrapper);

            // 获取结束位置
            const endRect = wrapper.getBoundingClientRect();

            // 计算偏移量
            const deltaX = startRect.left - endRect.left;
            const deltaY = startRect.top - endRect.top;

            // 设置初始位置（使用transform将卡牌移回原始位置）
            wrapper.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
            wrapper.style.transition = 'none';
        }

        // 强制浏览器重排
        centeredWrappers[0].offsetHeight;

        // 使用requestAnimationFrame确保初始状态已应用
        await new Promise(resolve => requestAnimationFrame(resolve));

        // 同时启动所有卡牌的移动动画
        for (let i = 0; i < 3; i++) {
            const wrapper = centeredWrappers[i];
            wrapper.style.transition = 'transform 0.6s ease-out';
        }

        // 再次使用requestAnimationFrame确保transition已设置
        await new Promise(resolve => requestAnimationFrame(resolve));

        // 同时移动所有卡牌到目标位置
        for (let i = 0; i < 3; i++) {
            const wrapper = centeredWrappers[i];
            wrapper.style.transform = 'translate(0, 0)';
        }

        // 等待移动完成
        await sleep(600);

        // 清理所有卡牌的样式
        for (let i = 0; i < 3; i++) {
            const wrapper = centeredWrappers[i];
            wrapper.style.transform = '';
            wrapper.style.transition = '';
        }

        // 移除居中容器
        centeredContainer.remove();

        // 第二阶段：依次翻开卡牌并显示结果
        await sleep(200);
        for (let i = 0; i < 3; i++) {
            // 检查是否需要中断
            if (shouldCancelAnimation) {
                console.log('Animation cancelled during card flipping phase');
                return;
            }

            const targetRow = threeCardLayout.children[i];
            const card = targetRow.querySelector('.card');
            const resultContainer = targetRow.querySelector('.row-result-container');

            // 翻转卡牌
            card.classList.add('flipped');

            // 显示结果
            await sleep(800);
            displayResultThree(drawnCards[i], positions[i], resultContainer);

            // 间隔后翻开下一张
            if (i < 2) {
                await sleep(600);
            }
        }

    } else {
        // 重新占卜：直接翻转
        const rows = threeCardLayout.querySelectorAll('.three-card-row');

        for (let i = 0; i < 3; i++) {
            // 检查是否需要中断
            if (shouldCancelAnimation) {
                console.log('Animation cancelled during re-divination flip back');
                return;
            }

            const row = rows[i];
            const card = row.querySelector('.card');
            const cardFront = card.querySelector('.card-front');
            const resultContainer = row.querySelector('.row-result-container');

            // 翻回牌背
            card.classList.remove('flipped');
        }

        // 在翻转动画进行时更新卡面内容
        await sleep(400);
        for (let i = 0; i < 3; i++) {
            const row = rows[i];
            const cardFront = row.querySelector('.card-front');
            const resultContainer = row.querySelector('.row-result-container');

            const cardData = drawnCards[i];
            cardFront.innerHTML = '';
            resultContainer.innerHTML = '';
            resultContainer.style.opacity = '0';

            cardFront.className = `card-face card-front ${cardData.reversed ? 'reversed' : ''}`;
            const img = document.createElement('img');
            img.src = `source/${cardData.card.filename}`;
            img.alt = cardData.card.name;
            cardFront.appendChild(img);
        }

        // 依次翻到新牌面并显示结果
        await sleep(400);
        for (let i = 0; i < 3; i++) {
            const row = rows[i];
            const card = row.querySelector('.card');
            const resultContainer = row.querySelector('.row-result-container');

            await sleep(1000);
            card.classList.add('flipped');

            await sleep(800);
            displayResultThree(drawnCards[i], positions[i], resultContainer);
        }
    }
}

// 抽牌逻辑
function drawCards(count) {
    const drawn = [];

    for (let i = 0; i < count; i++) {
        let card;

        // 单张牌模式：5%概率抽到彩蛋牌（永劫或宇宙）
        if (currentMode === 'single' && Math.random() < 0.05) {
            // 从彩蛋牌中随机选择（id: 22-23）
            const easterEggCards = tarotCards.filter(c => c.id >= 22);
            card = easterEggCards[Math.floor(Math.random() * easterEggCards.length)];
        } else {
            // 从普通塔罗牌中抽取（id: 0-21）
            const normalCards = tarotCards.filter(c => c.id <= 21);
            const shuffled = shuffleArray([...normalCards]);
            card = shuffled[i % shuffled.length];
        }

        // 彩蛋牌（永劫、宇宙）始终为正位，增强惊喜感
        const isReversed = card.isEasterEgg ? false : Math.random() < 0.5;
        drawn.push({
            card: card,
            reversed: isReversed
        });
    }

    return drawn;
}

// Fisher-Yates 洗牌算法
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// 显示结果 - 单张牌模式
function displayResultsSingle(cards) {
    resultSection.innerHTML = '';

    cards.forEach((cardData) => {
        const result = document.createElement('div');
        result.className = 'card-result';

        const orientation = cardData.reversed ? '逆位' : '正位';
        const orientationClass = cardData.reversed ? 'reversed' : '';
        const data = cardData.reversed ? cardData.card.reversed : cardData.card.upright;

        result.innerHTML = `
            <h3>
                ${cardData.card.name}
                <span class="orientation-badge ${orientationClass}">${orientation}</span>
            </h3>
            <div class="keywords">
                ${cardData.card.keywords.map(kw => `<span class="keyword">${kw}</span>`).join('')}
            </div>
            <div class="meaning">${data.meaning}</div>
            <div class="interpretation">${data.interpretation}</div>
        `;

        resultSection.appendChild(result);
    });

    // 添加淡入动画
    setTimeout(() => {
        resultSection.classList.add('show');
    }, 100);
}

// 显示结果 - 三张牌模式（单张）
function displayResultThree(cardData, position, container) {
    const result = document.createElement('div');
    result.className = 'card-result';

    const orientation = cardData.reversed ? '逆位' : '正位';
    const orientationClass = cardData.reversed ? 'reversed' : '';
    const data = cardData.reversed ? cardData.card.reversed : cardData.card.upright;

    result.innerHTML = `
        <h3>
            <span style="color: #b8b8d1; font-size: 1rem; font-weight: normal;">【${position}】</span>
            ${cardData.card.name}
            <span class="orientation-badge ${orientationClass}">${orientation}</span>
        </h3>
        <div class="keywords">
            ${cardData.card.keywords.map(kw => `<span class="keyword">${kw}</span>`).join('')}
        </div>
        <div class="meaning">${data.meaning}</div>
        <div class="interpretation">${data.interpretation}</div>
    `;

    container.appendChild(result);
    container.style.opacity = '1';
}

// 辅助函数：延迟
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
