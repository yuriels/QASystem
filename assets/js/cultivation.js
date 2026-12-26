/* ==========================================================================
   量子飞升系统 · 个人修为（修炼系统）
   60 重境界、自动修炼、手动设置；所有存档都会经过校验后再使用
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var store = QA.store;
    var utils = QA.utils;
    var $ = QA.$;

    var KEY = 'cultivationData';
    var MAX_REALM = D.realms.length - 1;
    var EXP_PER_SECOND = 0.05;

    var cultivation = null;
    var intervalId = null;
    var lastTick = 0;
    var saveCounter = 0;

    function sanitize(raw) {
        raw = utils.isPlainObject(raw) ? raw : {};
        var realmIndex = Math.floor(utils.toNumber(raw.realmIndex, 0));
        realmIndex = utils.clamp(realmIndex, 0, MAX_REALM);
        var required = D.realms[realmIndex].expRequired;
        var currentExp = Math.max(0, utils.toNumber(raw.currentExp, 0));
        if (realmIndex === MAX_REALM) currentExp = 0;
        else if (required > 0) currentExp = currentExp % required;

        var daoName = typeof raw.daoName === 'string' ? raw.daoName.trim().slice(0, 20) : '';

        return {
            daoName: daoName || '无名修士',
            realmIndex: realmIndex,
            currentExp: Math.floor(currentExp * 100) / 100,
            totalExp: 0,
            isMeditating: raw.isMeditating === true
        };
    }

    function computeTotalExp(data) {
        var total = 0;
        for (var i = 0; i < data.realmIndex; i++) total += D.realms[i].expRequired;
        total += data.currentExp;
        data.totalExp = Math.floor(total * 100) / 100;
        return data.totalExp;
    }

    function save() {
        computeTotalExp(cultivation);
        store.setJSON(KEY, cultivation);
    }

    function updatePanel() {
        var realm = D.realms[cultivation.realmIndex];
        var isMax = cultivation.realmIndex >= MAX_REALM;
        var setText = function (id, text) {
            var node = document.getElementById(id);
            if (node) node.textContent = text;
        };
        var realmNameEl = $('#realmName');
        var realmMajorEl = $('#realmMajor');
        var expProgressEl = $('#expProgress');
        var expBarEl = $('#expBar');
        var avatarEl = $('#cultivationAvatar');
        var panel = $('#panelCultivation');

        setText('daoNameDisplay', cultivation.daoName);
        if (realmNameEl) {
            realmNameEl.textContent = realm.name;
            realmNameEl.style.color = realm.color;
        }
        if (realmMajorEl) realmMajorEl.textContent = realm.major;
        setText('totalExp', String(Math.floor(cultivation.totalExp * 10) / 10));
        setText('realmIndex', '#' + (cultivation.realmIndex + 1));
        if (avatarEl) avatarEl.style.color = realm.color;
        if (panel) panel.title = realm.desc;

        var required = realm.expRequired || 1;
        var progress = isMax ? 100 : Math.min((cultivation.currentExp / required) * 100, 100);
        if (expProgressEl) expProgressEl.textContent = isMax ? 'MAX' : (Math.floor(cultivation.currentExp) + ' / ' + required);
        if (expBarEl) expBarEl.style.width = progress + '%';
    }

    function syncInputs() {
        var daoInput = $('#daoNameInput');
        var realmSelect = $('#realmSelector');
        var expInput = $('#currentExpInput');
        var autoToggle = $('#autoMeditateToggle');
        if (daoInput) daoInput.value = cultivation.daoName;
        if (realmSelect) realmSelect.value = String(cultivation.realmIndex);
        if (expInput) expInput.value = Math.floor(cultivation.currentExp);
        if (autoToggle) autoToggle.checked = cultivation.isMeditating;
    }

    function gainExp(amount) {
        if (cultivation.realmIndex >= MAX_REALM) return;
        cultivation.currentExp += amount;
        var brokeThrough = false;
        while (cultivation.realmIndex < MAX_REALM) {
            var required = D.realms[cultivation.realmIndex].expRequired;
            if (cultivation.currentExp < required) break;
            cultivation.currentExp -= required;
            cultivation.realmIndex++;
            brokeThrough = true;
            var realm = D.realms[cultivation.realmIndex];
            QA.toast('境界突破：' + realm.major + ' · ' + realm.name, 'info', 2800);
            var realmSelect = $('#realmSelector');
            if (realmSelect) realmSelect.value = String(cultivation.realmIndex);
            var expInput = $('#currentExpInput');
            if (expInput) expInput.value = 0;
        }
        if (cultivation.realmIndex >= MAX_REALM) {
            cultivation.realmIndex = MAX_REALM;
            cultivation.currentExp = 0;
            cultivation.isMeditating = false;
            stopMeditation();
            var autoToggle = $('#autoMeditateToggle');
            if (autoToggle) autoToggle.checked = false;
            save();
            updatePanel();
            QA.toast('大道圆满，已臻道祖之境', 'info', 3600);
            return true;
        }
        if (brokeThrough) save();
        updatePanel();
        return brokeThrough;
    }

    function meditationTick() {
        var now = Date.now();
        // 后台标签页计时器会被节流，按真实经过时间补算（上限 60 秒）
        var elapsed = Math.min(60, Math.max(0, (now - lastTick) / 1000));
        lastTick = now;
        if (!cultivation.isMeditating || cultivation.realmIndex >= MAX_REALM) return;
        gainExp(EXP_PER_SECOND * elapsed);
        saveCounter++;
        if (saveCounter >= 5) {
            saveCounter = 0;
            save();
        }
    }

    function startMeditation() {
        if (intervalId) return;
        lastTick = Date.now();
        intervalId = window.setInterval(meditationTick, 1000);
    }

    function stopMeditation() {
        if (intervalId) {
            window.clearInterval(intervalId);
            intervalId = null;
        }
    }

    function onSaveClick() {
        var daoInput = $('#daoNameInput');
        var realmSelect = $('#realmSelector');
        var expInput = $('#currentExpInput');
        var autoToggle = $('#autoMeditateToggle');

        var realmIndex = realmSelect ? parseInt(realmSelect.value, 10) : cultivation.realmIndex;
        if (!(realmIndex >= 0 && realmIndex <= MAX_REALM)) realmIndex = cultivation.realmIndex;
        var required = D.realms[realmIndex].expRequired;
        var exp = expInput ? parseInt(expInput.value, 10) : 0;
        if (!Number.isFinite(exp) || exp < 0) exp = 0;
        if (realmIndex >= MAX_REALM || required <= 0) exp = 0;
        else exp = Math.min(exp, required - 1);

        cultivation.daoName = daoInput && daoInput.value.trim() ? daoInput.value.trim().slice(0, 20) : '无名修士';
        cultivation.realmIndex = realmIndex;
        cultivation.currentExp = exp;
        cultivation.isMeditating = autoToggle ? autoToggle.checked : cultivation.isMeditating;

        save();
        updatePanel();
        syncInputs();
        if (cultivation.isMeditating) startMeditation();
        else stopMeditation();
        QA.toast('修为已保存');
    }

    function onResetClick() {
        QA.confirm('确定要重置修为吗？将回到凡人境界！', { danger: true, confirmText: '重置', cancelText: '再想想' }).then(function (ok) {
            if (!ok) return;
            stopMeditation();
            cultivation = sanitize({});
            save();
            syncInputs();
            updatePanel();
            QA.toast('修为已重置');
        });
    }

    function onAutoToggle() {
        var autoToggle = $('#autoMeditateToggle');
        if (!autoToggle) return;
        cultivation.isMeditating = autoToggle.checked;
        save();
        if (cultivation.isMeditating && cultivation.realmIndex < MAX_REALM) startMeditation();
        else stopMeditation();
    }

    function init() {
        cultivation = sanitize(store.getJSON(KEY, {}, utils.isPlainObject));
        computeTotalExp(cultivation);

        var realmSelector = $('#realmSelector');
        if (realmSelector) {
            QA.clear(realmSelector);
            D.realms.forEach(function (realm, index) {
                realmSelector.appendChild(QA.el('option', { value: index, text: '[' + realm.major + '] ' + realm.name }));
            });
        }

        syncInputs();
        updatePanel();

        var saveBtn = $('#saveCultivationBtn');
        if (saveBtn) saveBtn.addEventListener('click', onSaveClick);
        var resetBtn = $('#resetCultivationBtn');
        if (resetBtn) resetBtn.addEventListener('click', onResetClick);
        var autoToggle = $('#autoMeditateToggle');
        if (autoToggle) autoToggle.addEventListener('change', onAutoToggle);

        if (cultivation.isMeditating && cultivation.realmIndex < MAX_REALM) startMeditation();

        // 关闭页面前把进度落盘
        window.addEventListener('pagehide', function () {
            if (cultivation) save();
        });
    }

    QA.cultivation = { get: function () { return cultivation; } };
    QA.register('cultivation', init);
})(window, document);
