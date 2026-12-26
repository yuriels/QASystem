/* ==========================================================================
   量子飞升系统 · 系统监控
   灵力运转（CPU）/ 识海容量（RAM）/ 丹田负荷（GPU）/ 丹田元气（电池）/
   灵根资质（磁盘）/ 鼎火温度 / 神魂线程 / 神识连接（网络）
   浏览器无法直接读取硬件数据时使用平滑的模拟值；能读到真实数据时（电池、
   网络状态、网速估算、Wallpaper Engine 磁盘、用户手动配置）优先使用真实数据
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var store = QA.store;
    var utils = QA.utils;
    var $ = QA.$;
    var clamp = utils.clamp;
    var rand = function (min, max) { return min + Math.random() * (max - min); };

    /* ======================================================================
       灵力 / 识海 / 丹田负荷
       ====================================================================== */

    var ENERGY_SEGMENTS = 20;
    var sim = {
        cpu: { value: 28, target: 34 },
        ram: { value: 46, target: 50 },
        gpu: { value: 24, target: 30 }
    };

    function initEnergyBar(id) {
        var container = document.getElementById(id);
        if (!container) return;
        QA.clear(container);
        for (var i = 0; i < ENERGY_SEGMENTS; i++) {
            container.appendChild(QA.el('div', { class: 'energy-segment' }));
        }
    }

    function renderEnergyBar(id, value, valueEl) {
        var container = document.getElementById(id);
        if (!container) return;
        var segments = container.children;
        var activeCount = Math.floor((value / 100) * segments.length);
        var warning = value > 80;
        for (var i = 0; i < segments.length; i++) {
            segments[i].classList.toggle('active', i < activeCount && !warning);
            segments[i].classList.toggle('warning', i < activeCount && warning);
        }
        if (valueEl) {
            valueEl.textContent = value + '%';
            valueEl.classList.toggle('warning', warning);
        }
    }

    function drift(metric, min, max, volatility) {
        metric.target = clamp(metric.target + (Math.random() - 0.5) * volatility * 2, min, max);
        metric.value += (metric.target - metric.value) * 0.22;
        return metric.value;
    }

    function updateSystemData() {
        var cpu = drift(sim.cpu, 8, 90, 9);
        var ram = drift(sim.ram, 30, 86, 5);
        var gpu = drift(sim.gpu, 6, 84, 11);
        renderEnergyBar('cpuBar', Math.round(cpu), $('#cpuValue'));
        renderEnergyBar('ramBar', Math.round(ram), $('#ramValue'));
        renderEnergyBar('gpuBar', Math.round(gpu), $('#gpuValue'));
        if (QA.waveforms && typeof QA.waveforms.setValues === 'function') {
            QA.waveforms.setValues({ cpu: cpu, ram: ram, gpu: gpu });
        }
    }

    /* ======================================================================
       神魂线程（进程列表）
       ====================================================================== */

    var processRows = [];

    function initProcessList() {
        var list = $('#processList');
        if (!list) return;
        QA.clear(list);
        processRows = [];
        D.processNames.forEach(function (name) {
            var valueEl = QA.el('span', { text: '--' });
            var row = QA.el('div', { class: 'process-item' }, [QA.el('span', { text: name }), valueEl]);
            list.appendChild(row);
            processRows.push({ el: valueEl, cpu: rand(2, 20), mem: rand(110, 180) });
        });
        updateProcessList();
    }

    function updateProcessList() {
        processRows.forEach(function (row) {
            row.cpu = clamp(row.cpu + rand(-4, 4), 0, 35);
            row.mem = clamp(row.mem + rand(-3, 3), 96, 220);
            row.el.textContent = Math.round(row.cpu) + '% / ' + Math.round(row.mem) + 'MB';
        });
    }

    /* ======================================================================
       灵根资质（磁盘）
       ====================================================================== */

    var DISK_CELLS = 15;
    var simulatedDisk = D.diskPresets[Math.floor(Math.random() * D.diskPresets.length)];
    var wallpaperDisk = null;

    function isValidDiskConfig(config) {
        if (!utils.isPlainObject(config)) return false;
        if (typeof config.totalGB !== 'number' || typeof config.usedGB !== 'number') return false;
        if (!Number.isFinite(config.totalGB) || !Number.isFinite(config.usedGB)) return false;
        return config.totalGB >= 1 && config.totalGB <= 10000000 && config.usedGB >= 0 && config.usedGB <= config.totalGB;
    }

    function getDiskData() {
        if (wallpaperDisk) return wallpaperDisk;
        var config = store.getJSON('userDiskConfig', null, isValidDiskConfig);
        if (config) return { totalGB: config.totalGB, usedGB: config.usedGB, source: '用户配置' };
        return { totalGB: simulatedDisk.total, usedGB: simulatedDisk.used, source: '模拟数据' };
    }

    function renderStorage() {
        var grid = $('#storageGrid');
        var label = $('#storageValue');
        if (!grid) return;
        var data = getDiskData();
        if (label) {
            label.textContent = data.usedGB.toFixed(1) + ' / ' + data.totalGB.toFixed(1) + ' GB';
            label.title = '数据来源：' + data.source;
        }
        if (grid.children.length !== DISK_CELLS) {
            QA.clear(grid);
            for (var i = 0; i < DISK_CELLS; i++) grid.appendChild(QA.el('div', { class: 'hex-cell' }));
        }
        var percent = clamp((data.usedGB / data.totalGB) * 100, 0, 100);
        var activeCount = Math.floor((percent / 100) * DISK_CELLS);
        for (var j = 0; j < grid.children.length; j++) {
            grid.children[j].classList.toggle('active', j < activeCount);
        }
        var panel = $('#panel8');
        if (panel) panel.title = '灵根资质 · 数据来源：' + data.source;
    }

    function tryWallpaperDisk() {
        if (!window.wallpaper || typeof window.wallpaper.getSystemInfo !== 'function') return;
        try {
            Promise.resolve(window.wallpaper.getSystemInfo()).then(function (info) {
                if (!info || !Array.isArray(info.drives)) return;
                var quota = 0, usage = 0;
                info.drives.forEach(function (drive) {
                    quota += Number(drive.capacity) || 0;
                    usage += Number(drive.usedSpace) || 0;
                });
                if (quota > 0) {
                    var GB = 1024 * 1024 * 1024;
                    wallpaperDisk = { totalGB: quota / GB, usedGB: clamp(usage / GB, 0, quota / GB), source: 'Wallpaper Engine' };
                    renderStorage();
                }
            }).catch(function () { /* Wallpaper Engine 未提供磁盘信息 */ });
        } catch (e) { /* ignore */ }
    }

    function initDiskConfigUI() {
        var totalInput = $('#diskTotalGB');
        var usedInput = $('#diskUsedGB');
        var saveBtn = $('#saveDiskBtn');
        var resetBtn = $('#resetDiskBtn');
        var errorEl = $('#diskError');

        var saved = store.getJSON('userDiskConfig', null, isValidDiskConfig);
        if (saved) {
            if (totalInput) totalInput.value = saved.totalGB;
            if (usedInput) usedInput.value = saved.usedGB;
        }

        function showError(message) {
            if (errorEl) errorEl.textContent = message || '';
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', function () {
                var totalGB = Math.floor(Number(totalInput ? totalInput.value : NaN));
                var usedGB = Math.floor(Number(usedInput ? usedInput.value : NaN));
                if (!Number.isFinite(totalGB) || totalGB < 1) {
                    showError('请输入有效的总容量（≥ 1 GB）');
                    return;
                }
                if (!Number.isFinite(usedGB) || usedGB < 0 || usedGB > totalGB) {
                    showError('已用空间需在 0 与总容量之间');
                    return;
                }
                showError('');
                if (!store.setJSON('userDiskConfig', { totalGB: totalGB, usedGB: usedGB })) {
                    QA.toast('保存失败：本地存储不可用', 'error');
                    return;
                }
                renderStorage();
                QA.toast('磁盘配置已保存');
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', function () {
                store.remove('userDiskConfig');
                if (totalInput) totalInput.value = '';
                if (usedInput) usedInput.value = '';
                showError('');
                renderStorage();
                QA.toast('已恢复默认磁盘显示');
            });
        }
    }

    /** 控制台便捷方法：configureDisk(1024, 512) */
    window.configureDisk = function (totalGB, usedGB) {
        var config = { totalGB: Number(totalGB), usedGB: Number(usedGB) };
        if (!isValidDiskConfig(config)) {
            console.warn('[QA] configureDisk 参数无效：需要 totalGB >= 1 且 0 <= usedGB <= totalGB');
            return false;
        }
        store.setJSON('userDiskConfig', { totalGB: config.totalGB, usedGB: config.usedGB });
        var totalInput = $('#diskTotalGB');
        var usedInput = $('#diskUsedGB');
        if (totalInput) totalInput.value = config.totalGB;
        if (usedInput) usedInput.value = config.usedGB;
        renderStorage();
        return true;
    };

    /* ======================================================================
       丹田元气（电池）
       ====================================================================== */

    var batteryValue, energyOrb;

    function renderBattery(level, charging) {
        if (!batteryValue) return;
        var percent = Math.round(clamp(level, 0, 1) * 100);
        batteryValue.textContent = percent + '%';
        var low = percent < 30 && !charging;
        if (energyOrb) {
            energyOrb.classList.toggle('low', low);
            energyOrb.classList.toggle('charging', !!charging);
            energyOrb.title = charging ? '充电中' : low ? '电量偏低' : '';
        }
        var panel = $('#panel7');
        if (panel) panel.title = charging ? '丹田元气 · 正在充能' : '丹田元气';
    }

    function simulateBattery() {
        var level = 0.87;
        renderBattery(level, false);
        window.setInterval(function () {
            level = clamp(level + (Math.random() - 0.5) * 0.02, 0.2, 1);
            renderBattery(level, false);
        }, 5000);
    }

    function initBattery() {
        batteryValue = $('#batteryValue');
        energyOrb = $('#energyOrb');
        if (navigator.getBattery) {
            navigator.getBattery().then(function (battery) {
                var update = function () { renderBattery(battery.level, battery.charging); };
                update();
                battery.addEventListener('levelchange', update);
                battery.addEventListener('chargingchange', update);
            }).catch(simulateBattery);
        } else {
            simulateBattery();
        }
    }

    /* ======================================================================
       鼎火温度
       ====================================================================== */

    var tempSim = { value: 46, target: 46 };

    function updateTemperature() {
        var valueEl = $('#tempValue');
        var fillEl = $('#thermoFill');
        tempSim.target = clamp(tempSim.target + rand(-4, 4), 38, 74);
        tempSim.value += (tempSim.target - tempSim.value) * 0.35;
        var temp = Math.round(tempSim.value);
        if (valueEl) {
            valueEl.textContent = temp + '°C';
            valueEl.classList.toggle('warning', temp > 75);
        }
        if (fillEl) fillEl.style.height = clamp(temp, 5, 95) + '%';
    }

    /* ======================================================================
       神识连接（网络）
       ====================================================================== */

    var netSim = { latency: 16, bandwidth: 180 };

    function renderNetworkStatus() {
        var el = $('#networkStatus');
        if (!el) return;
        var online = navigator.onLine !== false;
        el.textContent = online ? 'ONLINE' : 'OFFLINE';
        el.classList.toggle('online', online);
        el.classList.toggle('offline', !online);
    }

    function updateNetworkData() {
        var latencyEl = $('#latency');
        var bandwidthEl = $('#bandwidth');
        netSim.latency = clamp(netSim.latency + rand(-3, 3), 4, 38);
        var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        var bandwidth;
        if (connection && typeof connection.downlink === 'number' && connection.downlink > 0) {
            bandwidth = Math.round(connection.downlink); // NetworkInformation.downlink 单位即 Mbps（估算值）
        } else {
            netSim.bandwidth = clamp(netSim.bandwidth + rand(-15, 15), 50, 500);
            bandwidth = Math.round(netSim.bandwidth);
        }
        if (latencyEl) latencyEl.textContent = Math.round(netSim.latency) + 'ms';
        if (bandwidthEl) bandwidthEl.textContent = bandwidth + ' Mbps';
        renderNetworkStatus();
    }

    /* ======================================================================
       初始化
       ====================================================================== */

    QA.register('monitors', function () {
        initEnergyBar('cpuBar');
        initEnergyBar('ramBar');
        initEnergyBar('gpuBar');
        updateSystemData();

        initProcessList();
        renderStorage();
        initDiskConfigUI();
        tryWallpaperDisk();

        initBattery();
        updateTemperature();
        updateNetworkData();

        window.addEventListener('online', renderNetworkStatus);
        window.addEventListener('offline', renderNetworkStatus);

        window.setInterval(updateSystemData, 1000);
        window.setInterval(updateProcessList, 2000);
        window.setInterval(updateTemperature, 3000);
        window.setInterval(updateNetworkData, 3000);
    });
})(window, document);
