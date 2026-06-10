// ==================== Polaroid 相片底部日期 caption ====================
// 读取每页的 .page-date 文本，格式化后写到该页所有 .image-wrapper 的 data-caption 属性
// CSS 里用 content: attr(data-caption) 渲染到相框底部白色留白处

(function () {
    function formatDate(dateText) {
        if (!dateText) return '';
        // 从 "2022年03月30日" / "2022.03.30" / "2022-3-30" 等各种格式里抓取年月日
        const m = dateText.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
        if (!m) return '';
        return `${m[1]}.${m[2].padStart(2, '0')}.${m[3].padStart(2, '0')}`;
    }

    function applyCaptions() {
        const pages = document.querySelectorAll('.page[data-page-id]');
        pages.forEach(page => {
            const dateEl = page.querySelector('.page-date');
            if (!dateEl) return;
            const caption = formatDate(dateEl.textContent);
            if (!caption) return;

            page.querySelectorAll('.image-wrapper').forEach(w => {
                if (!w.hasAttribute('data-caption')) {
                    w.setAttribute('data-caption', caption);
                }
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyCaptions);
    } else {
        applyCaptions();
    }
})();
