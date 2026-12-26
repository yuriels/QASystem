/* ==========================================================================
   量子飞升系统 · 氛围与交互
   灵石市场跑马灯 / 黄历日历 / 灵力积累 / 专注模式与虚空模式 /
   点击涟漪 / 鼠标准星 / 面板 3D 倾斜 / 启动画面
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var store = QA.store;
    var utils = QA.utils;
    var $ = QA.$;
    var $$ = QA.$$;
    var el = QA.el;

    /* ======================================================================
       灵石市场（离线演示行情）
       ====================================================================== */

    function initTicker() {
        var ticker = $('#tickerContent');
        if (!ticker) return;
        QA.clear(ticker);
        ticker.appendChild(buildTickerGroup());
        ticker.appendChild(buildTickerGroup()); // 复制一份实现无缝滚动
        var panel = $('#panel12');
        if (panel) panel.title = '演示行情数据，非实时报价';
    }

    function buildTickerGroup() {
        var fragment = document.createDocumentFragment();
        D.cryptoData.forEach(function (crypto) {
            var up = crypto.change >= 0;
            fragment.appendChild(el('span', {
                class: 'ticker-item ' + (up ? 'up' : 'down'),
                text: crypto.name + ': $' + crypto.price.toFixed(2) + ' ' + (up ? '▲' : '▼') + ' ' + Math.abs(crypto.change) + '%'
            }));
        });
        return fragment;
    }

    /* ======================================================================
       黄历日历
       ====================================================================== */

    var WEEKDAYS_HEAD = ['日', '一', '二', '三', '四', '五', '六'];
    var lastCalendarDayKey = '';

    function renderCalendar() {
        var grid = $('#calendarGrid');
        if (!grid) return;
        var now = new Date();
        var year = now.getFullYear();
        var month = now.getMonth();
        var today = now.getDate();
        lastCalendarDayKey = year + '-' + month + '-' + today;

        var firstWeekday = new Date(year, month, 1).getDay();
        var daysInMonth = new Date(year, month + 1, 0).getDate();
        var prevMonthDays = new Date(year, month, 0).getDate();
        var totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

        QA.clear(grid);

        var todayLunar = QA.clock ? QA.clock.getLunar(now) : null;
        var yearLabel = todayLunar && todayLunar.display.indexOf(' · ') > 0 ? todayLunar.display.split(' · ')[1] : '';
        grid.appendChild(el('div', { class: 'calendar-head' }, [
            el('strong', { text: year + '年' + (month + 1) + '月' }),
            el('span', { text: yearLabel })
        ]));

        WEEKDAYS_HEAD.forEach(function (name) {
            grid.appendChild(el('div', { class: 'calendar-day', text: name, style: { color: 'var(--cyan)' } }));
        });

        for (var i = 0; i < totalCells; i++) {
            var dayNumber = i - firstWeekday + 1;
            var cellDate, otherMonth = false;
            if (dayNumber < 1) {
                cellDate = new Date(year, month - 1, prevMonthDays + dayNumber);
                otherMonth = true;
            } else if (dayNumber > daysInMonth) {
                cellDate = new Date(year, month + 1, dayNumber - daysInMonth);
                otherMonth = true;
            } else {
                cellDate = new Date(year, month, dayNumber);
            }
            var weekday = cellDate.getDay();
            var cls = 'calendar-day';
            if (otherMonth) cls += ' other-month';
            else if (weekday === 0 || weekday === 6) cls += ' weekend';
            if (!otherMonth && dayNumber === today) cls += ' today';

            var lunar = QA.clock ? QA.clock.getLunar(cellDate) : null;
            if (!otherMonth && lunar && lunar.dayNum === 1) cls += ' is-lunar-first';

            var cell = el('div', {
                class: cls,
                text: String(cellDate.getDate()),
                title: cellDate.getFullYear() + '年' + (cellDate.getMonth() + 1) + '月' + cellDate.getDate() + '日' + (lunar ? ' · 农历' + lunar.display.split(' · ')[0] : '')
            });
            grid.appendChild(cell);
        }
    }

    /* ======================================================================
       灵力积累（点击计数器）
       ====================================================================== */

    function initPowerCounter() {
        var countEl = $('#clickCount');
        var bonusEl = $('#powerBonus');
        if (!countEl) return;
        var saved = parseInt(store.get('clickCount', '0'), 10);
        var count = Number.isFinite(saved) && saved >= 0 ? Math.min(saved, 999999999) : 0;
        var bonusTimer = null;

        function persist() {
            store.set('clickCount', String(count));
        }

        function showBonus() {
            if (!bonusEl) return;
            bonusEl.classList.remove('show');
            void bonusEl.offsetWidth;
            bonusEl.classList.add('show');
            if (bonusTimer) window.clearTimeout(bonusTimer);
            bonusTimer = window.setTimeout(function () { bonusEl.classList.remove('show'); }, 700);
        }

        document.addEventListener('click', function (event) {
            var target = event.target;
            if (!(target instanceof Element)) return;
            if (target.closest('button, input, select, textarea, a, label, [role="button"], .settings-header, .shortcut-item, dialog')) return;
            count++;
            countEl.textContent = String(count);
            persist();
            showBonus();
        });
    }

    /* ======================================================================
       专注模式 / 虚空模式
       ====================================================================== */

    var focusMode = false;
    var voidMode = false;

    function setFocusMode(next, silent) {
        focusMode = next;
        document.body.classList.toggle('focus-mode', focusMode);
        if (!silent) {
            if (focusMode) QA.toast('已进入专注模式，再次点击时钟或按 Esc 退出', 'info', 2200);
        }
    }

    function setVoidMode(next) {
        voidMode = next;
        document.body.classList.toggle('void-mode', voidMode);
        var toggle = $('#focusToggle');
        var status = $('#focusStatus');
        if (toggle) toggle.textContent = voidMode ? '退出虚空' : '进入虚空';
        if (status) status.textContent = voidMode ? '已开启' : '已关闭';
    }

    function initFocusModes() {
        var timeEl = $('#timeDisplay');
        var dateCn = $('#dateCn');
        var dateEn = $('#dateEn');
        var clockContainer = $('.clock-container');

        function toggleFocus(event) {
            if (event && window.getSelection && String(window.getSelection()).length > 0) return;
            setFocusMode(!focusMode);
        }
        if (timeEl) timeEl.addEventListener('click', toggleFocus);
        if (dateCn) dateCn.addEventListener('click', toggleFocus);
        if (dateEn) dateEn.addEventListener('click', toggleFocus);
        if (clockContainer) clockContainer.title = '点击切换专注模式';

        var focusToggle = $('#focusToggle');
        if (focusToggle) {
            focusToggle.addEventListener('click', function () { setVoidMode(!voidMode); });
        }

        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape') return;
            if (document.querySelector('dialog[open]')) return;
            if (focusMode) setFocusMode(false, true);
            if (voidMode) setVoidMode(false);
        });
    }

    /* ======================================================================
       鼠标交互：涟漪 / 准星 / 面板倾斜
       ====================================================================== */

    function initRipple() {
        if (QA.reducedMotion()) return;
        document.addEventListener('click', function (event) {
            var ripple = el('div', { class: 'ripple', style: { left: event.clientX + 'px', top: event.clientY + 'px' } });
            document.body.appendChild(ripple);
            window.setTimeout(function () { if (ripple.parentNode) ripple.parentNode.removeChild(ripple); }, 650);
        });
    }

    function initCursorTrail() {
        if (QA.reducedMotion()) return;
        if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
        var trail = el('div', { class: 'cursor-trail', 'aria-hidden': 'true' });
        document.body.appendChild(trail);
        var pending = null;
        var rafId = null;
        document.addEventListener('pointermove', function (event) {
            if (event.pointerType && event.pointerType !== 'mouse') return;
            pending = event;
            if (rafId) return;
            rafId = window.requestAnimationFrame(function () {
                rafId = null;
                if (!pending) return;
                trail.style.transform = 'translate(' + pending.clientX + 'px, ' + pending.clientY + 'px)';
                trail.style.opacity = '0.55';
                pending = null;
            });
        });
        document.addEventListener('pointerleave', function () { trail.style.opacity = '0'; });
        document.addEventListener('pointerenter', function () { trail.style.opacity = '0.55'; });
    }

    function initPanelTilt() {
        if (QA.reducedMotion()) return;
        if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
        var activePanel = null;
        var pendingEvent = null;
        var rafId = null;

        function reset(panel) {
            if (panel) panel.style.transform = '';
        }

        function applyTilt() {
            rafId = null;
            var event = pendingEvent;
            pendingEvent = null;
            if (!activePanel || !event) return;
            var rect = activePanel.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var px = (event.clientX - rect.left) / rect.width - 0.5;
            var py = (event.clientY - rect.top) / rect.height - 0.5;
            activePanel.style.transform =
                'perspective(1000px) rotateX(' + (-py * 3).toFixed(2) + 'deg) rotateY(' + (px * 3).toFixed(2) + 'deg)';
        }

        document.addEventListener('pointermove', function (event) {
            if (event.pointerType && event.pointerType !== 'mouse') return;
            var panel = event.target && event.target.closest ? event.target.closest('.glass-panel') : null;
            if (panel !== activePanel) {
                reset(activePanel);
                activePanel = panel;
                pendingEvent = null;
            }
            if (!activePanel) return;
            pendingEvent = event;
            if (!rafId) rafId = window.requestAnimationFrame(applyTilt);
        });
        document.addEventListener('pointerleave', function () {
            reset(activePanel);
            activePanel = null;
            pendingEvent = null;
        });
        // 面板被隐藏时恢复其 transform，避免下次显示时残留角度
        QA.on('panels:change', function () {
            reset(activePanel);
            activePanel = null;
            pendingEvent = null;
        });
    }

    /* ======================================================================
       天象监测装饰六边形
       ====================================================================== */

    function initWeatherHex() {
        var grid = $('#hexGrid');
        if (!grid) return;
        QA.clear(grid);
        for (var i = 0; i < 25; i++) {
            grid.appendChild(el('div', { class: 'hex-cell' + (Math.random() > 0.6 ? ' active' : '') }));
        }
        window.setInterval(function () {
            var cells = grid.children;
            for (var j = 0; j < cells.length; j++) {
                if (Math.random() > 0.7) cells[j].classList.toggle('active');
            }
        }, 2000);
    }

    /* ======================================================================
       启动画面
       ====================================================================== */

    function initBoot() {
        var overlay = $('#bootOverlay');
        var line = $('#bootLine');
        if (!overlay) return;
        var reduced = QA.reducedMotion();
        window.setTimeout(function () { if (line) line.classList.add('loaded'); }, reduced ? 0 : 80);
        window.setTimeout(function () {
            overlay.classList.add('hidden');
            window.setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 650);
        }, reduced ? 60 : 900);
    }

    QA.register('ambient', function () {
        initTicker();
        renderCalendar();
        window.setInterval(function () {
            var d = new Date();
            var key = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
            if (key !== lastCalendarDayKey) renderCalendar();
        }, 60000);

        initPowerCounter();
        initFocusModes();
        initRipple();
        initCursorTrail();
        initPanelTilt();
        initWeatherHex();
        initBoot();
    });
})(window, document);
