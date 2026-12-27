/* ==========================================================================
   量子飞升系统 · 全局设置
   统一读写 qaSettings（含旧版 localStorage 键的平滑迁移），
   并把设置变化通过事件总线通知各模块：
     theme:change / background:change / clock:change / font:change /
     panels:change / audioviz:change / copyright:change
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var store = QA.store;
    var utils = QA.utils;
    var $ = QA.$;
    var $$ = QA.$$;
    var clamp = utils.clamp;

    var STORAGE_KEY = 'qaSettings';

    var FONT_FAMILIES = {
        harmony: "'HarmonyOS Sans SC', 'HarmonyOS Sans', 'Heiti SC', 'Microsoft YaHei', sans-serif",
        song: "'SimSun', 'SongTi SC', 'STSong', 'Noto Serif SC', serif",
        kai: "'KaiTi', 'STKaiti', 'KaiTi_GB2312', serif",
        fangsong: "'FangSong', 'STFangsong', 'FangSong_GB2312', serif"
    };

    /* ---------------- 读取与校验 ---------------- */

    function pickEnum(value, allowed, fallback) {
        return allowed.indexOf(value) >= 0 ? value : fallback;
    }

    function pickBool(value, fallback) {
        return typeof value === 'boolean' ? value : fallback;
    }

    function pickPanelMap(raw, defaults) {
        var out = {};
        Object.keys(defaults).forEach(function (key) {
            out[key] = raw && typeof raw === 'object' && typeof raw[key] === 'boolean' ? raw[key] : defaults[key];
        });
        return out;
    }

    function sanitize(raw) {
        var def = D.DEFAULT_SETTINGS;
        raw = utils.isPlainObject(raw) ? raw : {};
        var speed = utils.toNumber(raw.effectSpeed, def.effectSpeed);
        var density = Math.round(utils.toNumber(raw.effectDensity, def.effectDensity));
        return {
            layoutVersion: def.layoutVersion,
            timeFormat: pickEnum(raw.timeFormat, D.TIME_FORMATS, def.timeFormat),
            dateFormat: pickEnum(raw.dateFormat, D.DATE_FORMATS, def.dateFormat),
            theme: pickEnum(raw.theme, D.THEMES, def.theme),
            wallpaper: pickEnum(raw.wallpaper, D.WALLPAPER_IDS, def.wallpaper),
            bgEffect: pickEnum(raw.bgEffect, D.BG_EFFECTS, def.bgEffect),
            effectSpeed: clamp(speed, 0.5, 2),
            effectDensity: clamp(density, 1, 3),
            fontFamily: pickEnum(raw.fontFamily, D.FONT_KEYS, def.fontFamily),
            leftPanels: pickPanelMap(raw.leftPanels, def.leftPanels),
            rightPanels: pickPanelMap(raw.rightPanels, def.rightPanels),
            settingsCollapsed: pickBool(raw.settingsCollapsed, def.settingsCollapsed),
            showCopyright: pickBool(raw.showCopyright, def.showCopyright),
            audioVisualizerEnabled: pickBool(raw.audioVisualizerEnabled, def.audioVisualizerEnabled)
        };
    }

    /**
     * v1 → v2 观星台改版迁移：
     * 面板显隐重置为精简默认（壁纸成为画面主角，HUD 只保留核心信息），
     * 旧的「网格」特效映射为「无」。
     */
    function migrateV1(raw) {
        var def = D.DEFAULT_SETTINGS;
        var source = utils.isPlainObject(raw) ? raw : {};
        var out = {};
        Object.keys(source).forEach(function (key) { out[key] = source[key]; });
        out.leftPanels = def.leftPanels;
        out.rightPanels = def.rightPanels;
        if (out.bgEffect === 'grid' || !out.bgEffect) out.bgEffect = 'none';
        out.layoutVersion = def.layoutVersion;
        return out;
    }

    /** 旧版本把各项设置分散存在多个键里，这里做一次性迁移 */
    function readLegacy() {
        var legacy = {};
        var bg = store.get('bgEffect', null);
        if (bg) legacy.bgEffect = bg;
        var theme = store.get('theme', null);
        if (theme) legacy.theme = theme;
        var font = store.get('fontFamily', null);
        if (font) legacy.fontFamily = font;
        var collapsed = store.get('settingsCollapsed', null);
        if (collapsed !== null) legacy.settingsCollapsed = collapsed === 'true';
        var copyright = store.get('showCopyright', null);
        if (copyright !== null) legacy.showCopyright = copyright === 'true';
        var viz = store.get('audioVisualizerEnabled', null);
        if (viz !== null) legacy.audioVisualizerEnabled = viz === 'true';
        return legacy;
    }

    var storedRaw = store.getJSON(STORAGE_KEY, null, utils.isPlainObject);
    var rawSettings = storedRaw || readLegacy();
    var needsMigration = !storedRaw || storedRaw.layoutVersion !== D.DEFAULT_SETTINGS.layoutVersion;
    if (needsMigration) rawSettings = migrateV1(rawSettings);
    var state = sanitize(rawSettings);

    function persist() {
        store.setJSON(STORAGE_KEY, state);
    }

    function set(patch) {
        Object.assign(state, patch);
        persist();
    }

    /* ---------------- 应用各项设置 ---------------- */

    function applyTheme(name) {
        document.documentElement.setAttribute('data-theme', name);
        QA.emit('theme:change', name);
    }

    function applyFont(name) {
        var rootStyle = document.documentElement.style;
        if (name === 'custom') {
            // 自选字体由 loadCustomFont / 上传逻辑负责应用
            return;
        }
        var stack = FONT_FAMILIES[name];
        if (stack) {
            rootStyle.setProperty('--font-ui', stack);
            rootStyle.setProperty('--font-brush', stack);
        } else {
            // 默认：恢复 CSS 中设计好的字体（标题书法体 + 界面科技体）
            rootStyle.removeProperty('--font-ui');
            rootStyle.removeProperty('--font-brush');
        }
        QA.emit('font:change', name);
    }

    function applyPanels(side) {
        var map = side === 'left' ? D.LEFT_PANELS : D.RIGHT_PANELS;
        var values = side === 'left' ? state.leftPanels : state.rightPanels;
        Object.keys(map).forEach(function (key) {
            var visible = values[key] !== false;
            var panel = document.getElementById(map[key]);
            if (panel) panel.classList.toggle('visible', visible);
            var toggle = document.getElementById('toggle' + key);
            if (toggle) toggle.checked = visible;
        });
        QA.emit('panels:change', side);
    }

    function applyCollapse(collapsed) {
        var content = $('#settingsPanelContent');
        var btn = $('#settingsCollapseBtn');
        if (content) content.classList.toggle('collapsed', collapsed);
        if (btn) {
            btn.textContent = collapsed ? '+' : '−';
            btn.setAttribute('aria-expanded', String(!collapsed));
            btn.setAttribute('aria-label', collapsed ? '展开设置面板' : '折叠设置面板');
        }
    }

    /* ---------------- 自定义字体 ---------------- */

    QA.on('copyright:change', function (visible) {
        var footer = document.getElementById('copyrightFooter');
        if (footer) footer.classList.toggle('visible', !!visible);
    });

    function applyCustomFontFamily(fontName) {
        var stack = "'" + fontName + "', 'Noto Sans SC', sans-serif";
        document.documentElement.style.setProperty('--font-ui', stack);
        document.documentElement.style.setProperty('--font-brush', stack);
    }

    function loadCustomFont() {
        var data = store.get('customFontData', null);
        var name = store.get('customFontName', null);
        if (!data || !name) return;
        // 只接受自身生成的名字，避免把任意字符串拼进 CSS
        if (!/^CustomFont_\d{10,16}$/.test(name)) return;
        if (data.indexOf('data:') !== 0) return;
        if (state.fontFamily !== 'custom') return;
        try {
            var face = new FontFace(name, 'url(' + JSON.stringify(data) + ')');
            face.load().then(function (loaded) {
                document.fonts.add(loaded);
                if (state.fontFamily === 'custom') applyCustomFontFamily(name);
            }).catch(function (err) {
                console.warn('[QA] 自定义字体加载失败', err);
            });
        } catch (err) {
            console.warn('[QA] 自定义字体不可用', err);
        }
    }

    function handleFontUpload(file, statusEl) {
        if (!file) return;
        var fileName = (file.name || '').toLowerCase();
        var validExt = ['.ttf', '.otf', '.woff', '.woff2'];
        var okExt = validExt.some(function (ext) { return fileName.length > ext.length && fileName.slice(-ext.length) === ext; });
        function setStatus(text, color) {
            if (!statusEl) return;
            statusEl.textContent = text;
            statusEl.style.color = color || '';
        }
        if (!okExt) {
            setStatus('请选择 .ttf / .otf / .woff / .woff2 字体文件', '#ff6b6b');
            return;
        }
        var MAX_SIZE = 1.5 * 1024 * 1024;
        if (file.size > MAX_SIZE) {
            setStatus('字体文件过大（上限 1.5 MB）', '#ff6b6b');
            return;
        }
        setStatus('正在加载字体…', '');
        file.arrayBuffer().then(function (buffer) {
            var fontName = 'CustomFont_' + Date.now();
            var face = new FontFace(fontName, buffer);
            return face.load().then(function (loaded) {
                document.fonts.add(loaded);
                applyCustomFontFamily(fontName);
                state.fontFamily = 'custom';
                persist();
                setStatus('字体加载成功', '#3ddc84');

                var reader = new FileReader();
                reader.onload = function (event) {
                    var saved = store.set('customFontData', event.target.result) && store.set('customFontName', fontName);
                    if (!saved) {
                        setStatus('字体已应用，但超出本地存储上限，刷新后需重新上传', '#ffd700');
                        QA.toast('字体体积超出本地存储上限，仅在本次会话生效', 'warning');
                    }
                };
                reader.onerror = function () {
                    setStatus('字体已应用，但无法缓存到本地', '#ffd700');
                };
                reader.readAsDataURL(file);
            });
        }).catch(function (err) {
            setStatus('字体加载失败：' + (err && err.message ? err.message : '格式不受支持'), '#ff6b6b');
        });
    }

    /* ---------------- 事件绑定 ---------------- */

    function bindCollapse() {
        var btn = $('#settingsCollapseBtn');
        if (btn) {
            btn.addEventListener('click', function (event) {
                event.stopPropagation();
                var next = !state.settingsCollapsed;
                set({ settingsCollapsed: next });
                applyCollapse(next);
            });
        }

        $$('.settings-header').forEach(function (header) {
            header.addEventListener('click', function () {
                var section = header.closest('.settings-section');
                if (!section) return;
                var collapsed = section.classList.toggle('collapsed');
                header.setAttribute('aria-expanded', String(!collapsed));
            });
        });
    }

    function bindClockOptions() {
        $$('input[name="timeFormat"]').forEach(function (radio) {
            radio.addEventListener('change', function (event) {
                if (!event.target.checked) return;
                set({ timeFormat: event.target.value });
                QA.emit('clock:change');
            });
        });
        $$('input[name="dateFormat"]').forEach(function (radio) {
            radio.addEventListener('change', function (event) {
                if (!event.target.checked) return;
                set({ dateFormat: event.target.value });
                QA.emit('clock:change');
            });
        });
    }

    function bindPanelToggles() {
        function bind(side, map) {
            Object.keys(map).forEach(function (key) {
                var toggle = document.getElementById('toggle' + key);
                if (!toggle) return;
                toggle.addEventListener('change', function (event) {
                    var values = side === 'left' ? state.leftPanels : state.rightPanels;
                    values[key] = event.target.checked;
                    persist();
                    var panel = document.getElementById(map[key]);
                    if (panel) panel.classList.toggle('visible', event.target.checked);
                    QA.emit('panels:change', side);
                });
            });
        }
        bind('left', D.LEFT_PANELS);
        bind('right', D.RIGHT_PANELS);
    }

    function syncThemeRadios(value) {
        $$('input[name="theme"]').forEach(function (radio) {
            radio.checked = radio.value === value;
        });
        syncLabelStates();
    }

    /**
     * 给包住单选框 / 复选框的 label 打上 is-checked 类。
     * 选中态高亮同时写了 :has() 与 .is-checked 两套选择器，
     * 这样在不支持 :has() 的旧版 Chromium（如部分 Wallpaper Engine CEF）里也能正常高亮。
     */
    function syncLabelStates() {
        $$('label').forEach(function (label) {
            var input = label.querySelector('input[type="radio"], input[type="checkbox"]');
            if (input) label.classList.toggle('is-checked', !!input.checked);
        });
    }

    function bindCheckStateSync() {
        document.addEventListener('change', function (event) {
            var input = event.target;
            if (!input || !input.closest) return;
            if (input.type !== 'radio' && input.type !== 'checkbox') return;
            var label = input.closest('label');
            if (label) label.classList.toggle('is-checked', !!input.checked);
            // 同组单选：其余选项的 label 也要刷新
            if (input.type === 'radio' && input.name) {
                $$('input[name="' + input.name + '"]').forEach(function (radio) {
                    var owner = radio.closest('label');
                    if (owner) owner.classList.toggle('is-checked', !!radio.checked);
                });
            }
        });
    }

    function bindTheme() {
        $$('input[name="theme"]').forEach(function (radio) {
            radio.addEventListener('change', function (event) {
                if (!event.target.checked) return;
                set({ theme: event.target.value });
                applyTheme(event.target.value);
            });
        });
    }

    function bindWallpaper() {
        $$('input[name="wallpaper"]').forEach(function (radio) {
            radio.addEventListener('change', function (event) {
                if (!event.target.checked) return;
                var wp = D.getWallpaper(event.target.value);
                if (!wp || wp.id === state.wallpaper) return;
                var patch = { wallpaper: wp.id };
                // 每张壁纸带一个推荐色调，切换时同步主题（用户仍可在「色调主题」中自由改回）
                if (wp.tone && D.THEMES.indexOf(wp.tone) >= 0 && wp.tone !== state.theme) {
                    patch.theme = wp.tone;
                    applyTheme(wp.tone);
                    syncThemeRadios(wp.tone);
                }
                set(patch);
                QA.emit('wallpaper:change', wp.id);
            });
        });
    }

    function syncEffectControls() {
        var disabled = state.bgEffect === 'none';
        var speedSlider = $('#effectSpeed');
        var densitySlider = $('#effectDensity');
        if (speedSlider) speedSlider.disabled = disabled;
        if (densitySlider) densitySlider.disabled = disabled;
        var box = $('.effect-controls');
        if (box) box.classList.toggle('is-disabled', disabled);
    }

    function bindBackground() {
        $$('input[name="bgEffect"]').forEach(function (radio) {
            radio.addEventListener('change', function (event) {
                if (!event.target.checked) return;
                set({ bgEffect: event.target.value });
                syncEffectControls();
                QA.emit('background:change', { name: state.bgEffect, speed: state.effectSpeed, density: state.effectDensity });
            });
        });

        var speedSlider = $('#effectSpeed');
        if (speedSlider) {
            speedSlider.addEventListener('input', function (event) {
                state.effectSpeed = clamp(parseFloat(event.target.value) || 1, 0.5, 2);
                QA.emit('background:change', { name: state.bgEffect, speed: state.effectSpeed, density: state.effectDensity });
            });
            speedSlider.addEventListener('change', persist);
        }

        var densitySlider = $('#effectDensity');
        if (densitySlider) {
            densitySlider.addEventListener('input', function (event) {
                state.effectDensity = clamp(parseInt(event.target.value, 10) || 2, 1, 3);
                QA.emit('background:change', { name: state.bgEffect, speed: state.effectSpeed, density: state.effectDensity });
            });
            densitySlider.addEventListener('change', persist);
        }
    }

    function bindFont() {
        var selector = $('#font-selector');
        var uploadBox = $('#custom-font-upload');
        var fileInput = $('#font-file-input');
        var statusEl = $('#font-status');

        if (selector) {
            selector.addEventListener('change', function (event) {
                var value = event.target.value;
                if (D.FONT_KEYS.indexOf(value) < 0) return;
                state.fontFamily = value;
                persist();
                if (uploadBox) uploadBox.style.display = value === 'custom' ? 'block' : 'none';
                if (value !== 'custom') applyFont(value);
                else loadCustomFont();
            });
        }
        if (fileInput) {
            fileInput.addEventListener('change', function (event) {
                handleFontUpload(event.target.files && event.target.files[0], statusEl);
                event.target.value = '';
            });
        }
    }

    function bindMisc() {
        var copyrightToggle = $('#toggleCopyright');
        if (copyrightToggle) {
            copyrightToggle.addEventListener('change', function (event) {
                set({ showCopyright: event.target.checked });
                QA.emit('copyright:change', event.target.checked);
            });
        }
        var audioVizToggle = $('#toggleAudioViz');
        if (audioVizToggle) {
            audioVizToggle.addEventListener('change', function (event) {
                set({ audioVisualizerEnabled: event.target.checked });
                QA.emit('audioviz:change', event.target.checked);
            });
        }
    }

    function restoreControls() {
        function checkRadio(name, value) {
            $$('input[name="' + name + '"]').forEach(function (radio) {
                radio.checked = radio.value === value;
            });
        }
        checkRadio('timeFormat', state.timeFormat);
        checkRadio('dateFormat', state.dateFormat);
        checkRadio('theme', state.theme);
        checkRadio('wallpaper', state.wallpaper);
        checkRadio('bgEffect', state.bgEffect);

        var speedSlider = $('#effectSpeed');
        if (speedSlider) speedSlider.value = String(state.effectSpeed);
        var densitySlider = $('#effectDensity');
        if (densitySlider) densitySlider.value = String(state.effectDensity);
        syncEffectControls();

        var copyrightToggle = $('#toggleCopyright');
        if (copyrightToggle) copyrightToggle.checked = state.showCopyright;
        var audioVizToggle = $('#toggleAudioViz');
        if (audioVizToggle) audioVizToggle.checked = state.audioVisualizerEnabled;

        var selector = $('#font-selector');
        var uploadBox = $('#custom-font-upload');
        if (selector) selector.value = state.fontFamily;
        if (uploadBox) uploadBox.style.display = state.fontFamily === 'custom' ? 'block' : 'none';
    }

    function init() {
        restoreControls();
        if (needsMigration) persist(); // 迁移结果落盘，避免每次加载重复迁移
        applyTheme(state.theme);
        applyFont(state.fontFamily);
        loadCustomFont();
        applyCollapse(state.settingsCollapsed);
        applyPanels('left');
        applyPanels('right');
        QA.emit('copyright:change', state.showCopyright);
        QA.emit('audioviz:change', state.audioVisualizerEnabled);
        QA.emit('clock:change');
        QA.emit('wallpaper:change', state.wallpaper);
        QA.emit('background:change', { name: state.bgEffect, speed: state.effectSpeed, density: state.effectDensity });

        bindCollapse();
        bindClockOptions();
        bindPanelToggles();
        bindTheme();
        bindWallpaper();
        bindBackground();
        bindFont();
        bindMisc();
        bindCheckStateSync();
        syncLabelStates();
    }

    QA.settings = {
        get: function () { return state; },
        set: set,
        persist: persist,
        FONT_FAMILIES: FONT_FAMILIES
    };

    QA.register('settings', init);
})(window, document);
