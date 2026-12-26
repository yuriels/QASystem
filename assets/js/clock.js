/* ==========================================================================
   量子飞升系统 · 时钟与双历
   公历 + 农历（优先使用浏览器内置的 Intl 中国农历历法，准确处理大小月与闰月）
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var $ = QA.$;

    var WEEKDAYS_CN = ['日', '一', '二', '三', '四', '五', '六'];
    var timeEl, dateCnEl, dateEnEl;
    var timer = null;
    var lunarFormatter = null;
    var lunarYearFormatter = null;

    try {
        lunarFormatter = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'long', day: 'numeric' });
        lunarYearFormatter = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { year: 'numeric' });
    } catch (e) {
        lunarFormatter = null;
    }

    function getLunar(date) {
        if (lunarFormatter && lunarYearFormatter) {
            try {
                var parts = lunarFormatter.formatToParts(date);
                var monthRaw = '', dayNum = 0;
                parts.forEach(function (p) {
                    if (p.type === 'month') monthRaw = p.value;
                    else if (p.type === 'day') dayNum = parseInt(p.value, 10);
                });
                var yearName = '', relatedYear = date.getFullYear();
                lunarYearFormatter.formatToParts(date).forEach(function (p) {
                    if (p.type === 'yearName') yearName = p.value;
                    else if (p.type === 'relatedYear') relatedYear = parseInt(p.value, 10);
                });
                if (!monthRaw || !(dayNum >= 1 && dayNum <= 30)) return null;

                var leap = monthRaw.charAt(0) === '闰';
                var month = leap ? monthRaw.slice(1) : monthRaw;
                month = D.lunarMonthAlias[month] || month;
                var day = D.lunarDays[dayNum - 1] || '';
                var zodiac = D.zodiacAnimals[(((relatedYear - 4) % 12) + 12) % 12];
                var display = (leap ? '闰' : '') + month + day + ' · ' + yearName + zodiac + '年';
                return { month: (leap ? '闰' : '') + month, day: day, dayNum: dayNum, display: display };
            } catch (e) { /* 走降级分支 */ }
        }
        // 极老旧浏览器降级：近似值（不处理闰月）
        var start = new Date(1900, 0, 31);
        var diff = Math.floor((date - start) / 86400000);
        var m = Math.floor(diff / 29.53) % 12;
        var d = diff % 30;
        var z = D.zodiacAnimals[((date.getFullYear() - 1900) % 12 + 12) % 12];
        return {
            dayNum: ((d % 30) + 30) % 30 + 1,
            display: D.lunarMonths[((m % 12) + 12) % 12] + D.lunarDays[((d % 30) + 30) % 30] + ' · ' + date.getFullYear() + z + '年'
        };
    }

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function update() {
        if (!timeEl) return;
        var now = new Date();
        var settings = QA.settings.get();
        var hours = now.getHours();
        var minutes = pad(now.getMinutes());
        var seconds = pad(now.getSeconds());

        if (settings.timeFormat === '12') {
            var period = hours >= 12 ? 'PM' : 'AM';
            var h12 = hours % 12 || 12;
            timeEl.textContent = h12 + ':' + minutes + ':' + seconds + ' ' + period;
        } else {
            timeEl.textContent = pad(hours) + ':' + minutes + ':' + seconds;
        }

        var lunar = getLunar(now);
        if (settings.dateFormat === 'EN') {
            dateCnEl.textContent = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日 · 星期' + WEEKDAYS_CN[now.getDay()];
            dateEnEl.textContent = now.toLocaleDateString('en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            }).toUpperCase();
        } else {
            dateCnEl.textContent = lunar ? lunar.display : '';
            dateEnEl.textContent = now.toLocaleDateString('en-US', {
                weekday: 'short', month: 'short', day: 'numeric'
            }).toUpperCase();
        }
    }

    // 对齐到整秒，避免定时器长期漂移
    function tick() {
        update();
        var delay = 1000 - (Date.now() % 1000) + 4;
        timer = window.setTimeout(tick, delay);
    }

    QA.on('clock:change', function () { if (timeEl) update(); });

    QA.clock = {
        getLunar: getLunar,
        refresh: update
    };

    QA.register('clock', function () {
        timeEl = $('#timeDisplay');
        dateCnEl = $('#dateCn');
        dateEnEl = $('#dateEn');
        update();
        if (timer) window.clearTimeout(timer);
        tick();
        document.addEventListener('visibilitychange', function () {
            if (!document.hidden) update();
        });
    });
})(window, document);
