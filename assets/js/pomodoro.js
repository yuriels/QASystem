/* ==========================================================================
   量子飞升系统 · 闭关修炼（番茄钟）
   基于时间戳计时，后台标签页被节流也不会走慢
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var $ = QA.$;
    var $$ = QA.$$;

    var MODES = { 25: '入定', 5: '调息', 15: '冥想' };
    var RING_CIRCUMFERENCE = 283;

    var modeMinutes = 25;
    var totalMs = modeMinutes * 60 * 1000;
    var remainingMs = totalMs;
    var running = false;
    var endTime = 0;
    var timerId = null;
    var els = {};

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function formatTime(ms) {
        var totalSeconds = Math.max(0, Math.ceil(ms / 1000));
        return pad(Math.floor(totalSeconds / 60)) + ':' + pad(totalSeconds % 60);
    }

    function render() {
        if (els.time) els.time.textContent = formatTime(remainingMs);
        if (els.progress) {
            var fraction = totalMs > 0 ? remainingMs / totalMs : 0;
            els.progress.style.strokeDashoffset = String(RING_CIRCUMFERENCE - fraction * RING_CIRCUMFERENCE);
        }
    }

    function stopTicker() {
        if (timerId) {
            window.clearInterval(timerId);
            timerId = null;
        }
    }

    function tick() {
        if (!running) return;
        remainingMs = endTime - Date.now();
        if (remainingMs <= 0) {
            remainingMs = 0;
            render();
            complete();
            return;
        }
        render();
    }

    function start() {
        if (running) return;
        if (remainingMs <= 0) remainingMs = totalMs;
        endTime = Date.now() + remainingMs;
        running = true;
        if (els.start) els.start.textContent = '暂停';
        if (els.status) els.status.textContent = MODES[modeMinutes] + '中';
        stopTicker();
        timerId = window.setInterval(tick, 250);
        tick();
    }

    function pause() {
        if (!running) return;
        running = false;
        remainingMs = Math.max(0, endTime - Date.now());
        stopTicker();
        if (els.start) els.start.textContent = '继续';
        if (els.status) els.status.textContent = '已暂停';
        render();
    }

    function complete() {
        running = false;
        stopTicker();
        remainingMs = totalMs;
        if (els.start) els.start.textContent = '开始';
        if (els.status) els.status.textContent = '修炼完成';
        render();
        QA.toast('闭关结束 · ' + MODES[modeMinutes] + '完成', 'info', 3200);
    }

    function reset(idleStatus) {
        running = false;
        stopTicker();
        remainingMs = totalMs;
        if (els.start) els.start.textContent = '开始';
        if (els.status) els.status.textContent = idleStatus || '未开始';
        render();
    }

    function setMode(minutes) {
        modeMinutes = minutes;
        totalMs = minutes * 60 * 1000;
        reset(minutes === 25 ? '未开始' : MODES[minutes] + ' · 未开始');
    }

    QA.register('pomodoro', function () {
        els.start = $('#pomodoroStart');
        els.reset = $('#pomodoroReset');
        els.time = $('#pomodoroTime');
        els.progress = $('#pomodoroProgress');
        els.status = $('#pomodoroStatus');

        var modes = $$('.pomodoro-mode');
        modes.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var minutes = parseInt(btn.dataset.time, 10);
                if (!MODES[minutes]) return;
                modes.forEach(function (m) { m.classList.toggle('active', m === btn); });
                setMode(minutes);
            });
        });

        if (els.start) {
            els.start.addEventListener('click', function () {
                if (running) pause();
                else start();
            });
        }
        if (els.reset) {
            els.reset.addEventListener('click', function () { reset(); });
        }

        reset('未开始');
    });
})(window, document);
