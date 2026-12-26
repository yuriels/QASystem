/* ==========================================================================
   量子飞升系统 · 启动入口
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;

    function boot() {
        if (!QA || typeof QA.start !== 'function') {
            console.error('[QA] 核心脚本未加载');
            return;
        }
        QA.start();
        // 兜底：即使启动动画模块出错，也不能让遮罩一直挡住界面
        window.setTimeout(function () {
            var overlay = document.getElementById('bootOverlay');
            if (overlay) overlay.classList.add('hidden');
        }, 2200);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})(window, document);
