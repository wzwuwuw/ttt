// ==================== 图片/视频放大查看功能 ====================
const imageLightbox = document.getElementById('imageLightbox');
const lightboxImg = document.getElementById('lightboxImage');
const lightboxVideo = document.getElementById('lightboxVideo');
const lightboxClose = document.getElementById('lightboxClose');

let lightboxItems = [];
let currentLightboxIndex = -1;

function getBgMusicForLightbox() {
    return window.bgMusic || document.getElementById('bgMusic');
}

function ensureLightboxChrome() {
    if (!imageLightbox || imageLightbox.dataset.enhanced === 'true') return;

    const caption = document.createElement('div');
    caption.className = 'lightbox-caption';
    caption.id = 'lightboxCaption';

    const counter = document.createElement('div');
    counter.className = 'lightbox-counter';
    counter.id = 'lightboxCounter';

    const prev = document.createElement('button');
    prev.className = 'lightbox-nav lightbox-prev';
    prev.type = 'button';
    prev.setAttribute('aria-label', '上一张');
    prev.textContent = '‹';

    const next = document.createElement('button');
    next.className = 'lightbox-nav lightbox-next';
    next.type = 'button';
    next.setAttribute('aria-label', '下一张');
    next.textContent = '›';

    imageLightbox.appendChild(prev);
    imageLightbox.appendChild(next);
    imageLightbox.appendChild(caption);
    imageLightbox.appendChild(counter);

    prev.addEventListener('click', (e) => {
        e.stopPropagation();
        goLightbox(-1);
    });

    next.addEventListener('click', (e) => {
        e.stopPropagation();
        goLightbox(1);
    });

    imageLightbox.dataset.enhanced = 'true';
}

function getMediaSrc(el) {
    return el.currentSrc || el.src || el.getAttribute('src') || '';
}

function getMediaCaption(el) {
    const wrapper = el.closest('.image-wrapper, .love-media-item, .memory-archive-item, .last-meet-item');
    const page = el.closest('.page');
    const dateText = page && page.querySelector('.page-date')
        ? page.querySelector('.page-date').textContent.trim()
        : '';
    const wrapperCaption = wrapper ? wrapper.dataset.caption : '';
    const alt = el.getAttribute('alt') || '';

    return wrapperCaption || dateText || alt || '回忆';
}

function collectLightboxItems() {
    const media = Array.from(document.querySelectorAll(
        '.image-wrapper img, .image-wrapper video, .love-media-item img, .love-media-item video, .memory-archive-gallery img, .memory-archive-gallery video, .last-meet-gallery img, .last-meet-gallery video'
    ));

    lightboxItems = media
        .map(el => ({
            el,
            src: getMediaSrc(el),
            type: el.tagName.toLowerCase() === 'video' ? 'video' : 'image',
            caption: getMediaCaption(el)
        }))
        .filter(item => item.src);
}

function setLightboxItem(index) {
    if (!imageLightbox || !lightboxImg || !lightboxVideo) return;
    if (!lightboxItems.length) return;

    currentLightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
    const item = lightboxItems[currentLightboxIndex];
    const caption = document.getElementById('lightboxCaption');
    const counter = document.getElementById('lightboxCounter');
    const bgMusic = getBgMusicForLightbox();

    lightboxVideo.pause();
    lightboxVideo.removeAttribute('src');
    lightboxImg.removeAttribute('src');

    if (item.type === 'video') {
        if (bgMusic) bgMusic.pause();
        lightboxVideo.src = item.src;
        lightboxVideo.style.display = 'block';
        lightboxImg.style.display = 'none';
        lightboxVideo.play().catch(err => console.log('视频播放失败:', err));
    } else {
        lightboxImg.src = item.src;
        lightboxImg.alt = item.caption;
        lightboxImg.style.display = 'block';
        lightboxVideo.style.display = 'none';
    }

    if (caption) caption.textContent = item.caption;
    if (counter) counter.textContent = `${currentLightboxIndex + 1} / ${lightboxItems.length}`;
}

function openLightboxByElement(el) {
    ensureLightboxChrome();
    collectLightboxItems();

    const src = getMediaSrc(el);
    const index = lightboxItems.findIndex(item => item.src === src);
    if (index === -1) {
        lightboxItems.push({
            el,
            src,
            type: el.tagName.toLowerCase() === 'video' ? 'video' : 'image',
            caption: getMediaCaption(el)
        });
        currentLightboxIndex = lightboxItems.length - 1;
    } else {
        currentLightboxIndex = index;
    }

    imageLightbox.classList.add('active');
    document.body.classList.add('lightbox-open');
    setLightboxItem(currentLightboxIndex);
}

function goLightbox(direction) {
    if (!imageLightbox.classList.contains('active')) return;
    setLightboxItem(currentLightboxIndex + direction);
}

function closeLightbox() {
    imageLightbox.classList.remove('active');
    document.body.classList.remove('lightbox-open');
    lightboxVideo.pause();
    lightboxVideo.removeAttribute('src');
    lightboxImg.removeAttribute('src');

    const bgMusic = getBgMusicForLightbox();
    if (bgMusic) {
        bgMusic.play().catch(err => console.log('背景音乐播放失败:', err));
    }
}

ensureLightboxChrome();

document.addEventListener('click', (e) => {
    const img = e.target.closest('.image-wrapper img, .love-media-item img, .memory-archive-gallery img, .last-meet-gallery img');
    if (!img) return;
    e.stopPropagation();
    openLightboxByElement(img);
});

document.addEventListener('dblclick', (e) => {
    const video = e.target.closest('.image-wrapper video, .love-media-item video, .memory-archive-gallery video, .last-meet-gallery video');
    if (!video) return;
    e.stopPropagation();
    video.pause();
    openLightboxByElement(video);
});

lightboxVideo.addEventListener('play', () => {
    const bgMusic = getBgMusicForLightbox();
    if (bgMusic) bgMusic.pause();
});

lightboxVideo.addEventListener('pause', () => {
    const bgMusic = getBgMusicForLightbox();
    if (bgMusic && imageLightbox.classList.contains('active')) {
        bgMusic.play().catch(err => console.log('背景音乐播放失败:', err));
    }
});

lightboxClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
});

imageLightbox.addEventListener('click', closeLightbox);

lightboxImg.addEventListener('click', (e) => e.stopPropagation());
lightboxVideo.addEventListener('click', (e) => e.stopPropagation());

document.addEventListener('keydown', (e) => {
    if (!imageLightbox.classList.contains('active')) return;

    if (e.key === 'Escape') {
        closeLightbox();
    } else if (e.key === 'ArrowLeft') {
        goLightbox(-1);
    } else if (e.key === 'ArrowRight') {
        goLightbox(1);
    }
});

window.lightbox = {
    open(imageSrc) {
        ensureLightboxChrome();
        collectLightboxItems();
        const index = lightboxItems.findIndex(item => item.src === imageSrc);
        if (index === -1) {
            lightboxItems.push({ src: imageSrc, type: 'image', caption: '回忆' });
            currentLightboxIndex = lightboxItems.length - 1;
        } else {
            currentLightboxIndex = index;
        }
        imageLightbox.classList.add('active');
        document.body.classList.add('lightbox-open');
        setLightboxItem(currentLightboxIndex);
    },
    openVideo(videoSrc) {
        ensureLightboxChrome();
        collectLightboxItems();
        const index = lightboxItems.findIndex(item => item.src === videoSrc);
        if (index === -1) {
            lightboxItems.push({ src: videoSrc, type: 'video', caption: '视频回忆' });
            currentLightboxIndex = lightboxItems.length - 1;
        } else {
            currentLightboxIndex = index;
        }
        imageLightbox.classList.add('active');
        document.body.classList.add('lightbox-open');
        setLightboxItem(currentLightboxIndex);
    },
    close: closeLightbox
};
