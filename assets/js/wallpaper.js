/* ==========================================================================
   量子飞升系统 · 壁纸图层
   双层交叉淡入：先预加载目标 4K 图片，加载完成后再切换到下一层，
   避免切换时出现空白或闪烁；图片均为同源本地资源，路径来自 data.js 白名单
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var $ = QA.$;

    var slides = [];
    var activeIndex = 0;
    var currentId = null;
    var token = 0;

    function setSlideBackground(slide, wp) {
        if (!slide || !wp) return;
        // 路径来自静态数据表，不拼接任何用户输入
        slide.style.backgroundImage = 'url("' + wp.file + '")';
        slide.style.backgroundPosition = wp.position || 'center';
    }

    function apply(id) {
        if (!slides.length) return;
        var wp = D.getWallpaper(id);
        if (!wp || wp.id === currentId) return;

        var nextIndex = slides.length > 1 ? 1 - activeIndex : 0;
        var next = slides[nextIndex];
        var current = slides[activeIndex];
        if (!next) return;

        var myToken = ++token;
        var img = new Image();
        img.decoding = 'async';
        img.onload = function () {
            if (myToken !== token) return; // 期间又切换了，丢弃这次结果
            setSlideBackground(next, wp);
            // 强制重排：确保新图层从 opacity:0 开始过渡
            void next.offsetWidth;
            next.classList.add('is-active');
            if (current && current !== next) current.classList.remove('is-active');
            activeIndex = nextIndex;
            currentId = wp.id;
            QA.emit('wallpaper:applied', wp.id);
        };
        img.onerror = function () {
            if (myToken !== token) return;
            console.warn('[QA] 壁纸加载失败，保留当前画面:', wp.file);
        };
        img.src = wp.file;
    }

    function init() {
        slides = [$('#wallpaperA'), $('#wallpaperB')].filter(function (node) { return !!node; });
        if (!slides.length) return;
        var wp = D.getWallpaper(QA.settings.get().wallpaper);
        setSlideBackground(slides[0], wp);
        slides[0].classList.add('is-active');
        if (slides[1]) slides[1].classList.remove('is-active');
        activeIndex = 0;
        currentId = wp.id;
    }

    QA.on('wallpaper:change', function (id) { apply(id); });

    QA.wallpaper = {
        apply: apply,
        current: function () { return currentId; }
    };

    QA.register('wallpaper', init);
})(window, document);
