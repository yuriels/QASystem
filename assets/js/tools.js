/* ==========================================================================
   量子飞升系统 · 实用工具
   今日法语 / 天网（IP 信息）/ 闭关时长 / 灵符（备忘录）/
   炼金阵（单位换算 + 安全计算器）
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var store = QA.store;
    var utils = QA.utils;
    var $ = QA.$;
    var $$ = QA.$$;

    function setText(id, text) {
        var node = document.getElementById(id);
        if (node) node.textContent = text;
    }

    function todayKey() {
        var d = new Date();
        return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }

    /* ======================================================================
       今日法语
       ====================================================================== */

    var wisdom = {
        init: function () {
            var cache = store.getJSON('qaDailyQuote', null, function (v) {
                return utils.isPlainObject(v) && typeof v.text === 'string' && typeof v.source === 'string';
            });
            if (cache && cache.date === todayKey()) {
                this.render(cache.text, cache.source);
                return;
            }
            var self = this;
            QA.fetchJSON('https://v1.hitokoto.cn/?c=i&c=j&c=k&c=n&c=m&encode=json&maxlength=100', { timeout: 6000 })
                .then(function (data) {
                    if (!utils.isPlainObject(data) || typeof data.hitokoto !== 'string' || !data.hitokoto.trim()) throw new Error('bad payload');
                    var text = data.hitokoto.trim().slice(0, 120);
                    var source = typeof data.from === 'string' && data.from.trim() ? data.from.trim().slice(0, 40) : '佚名';
                    self.render(text, source);
                    store.setJSON('qaDailyQuote', { date: todayKey(), text: text, source: source });
                })
                .catch(function () {
                    self.fallback();
                });
        },
        render: function (text, source) {
            setText('wisdomText', text);
            setText('wisdomSource', '—— ' + source);
        },
        fallback: function () {
            var today = new Date();
            var start = new Date(today.getFullYear(), 0, 0);
            var dayOfYear = Math.floor((today - start) / 86400000);
            var quote = D.fallbackQuotes[dayOfYear % D.fallbackQuotes.length];
            this.render(quote.text, quote.source);
        }
    };

    /* ======================================================================
       天网（IP 信息）
       ====================================================================== */

    var ipInfo = {
        loaded: false,
        loading: false,
        init: function () {
            var self = this;
            var panel = $('#panel21');
            if (!panel) return;
            // 面板被隐藏时不发请求，显示后再加载
            if (panel.classList.contains('visible')) self.load();
            QA.on('panels:change', function (side) {
                if (side === 'right' && panel.classList.contains('visible') && !self.loaded) self.load();
            });
        },
        load: function () {
            if (this.loading || this.loaded) return;
            var self = this;
            var cache = store.getJSON('qaIpCache', null, function (v) {
                return utils.isPlainObject(v) && typeof v.savedAt === 'number' && utils.isPlainObject(v.data);
            });
            if (cache && Date.now() - cache.savedAt < 30 * 60 * 1000) {
                this.render(cache.data);
                this.loaded = true;
                return;
            }
            this.loading = true;
            function str(v) { return typeof v === 'string' ? v.trim().slice(0, 80) : ''; }
            QA.fetchJSON('https://ipwho.is/', { timeout: 8000 }).then(function (data) {
                if (!utils.isPlainObject(data) || data.success === false || !str(data.ip)) throw new Error('ipwho error');
                return {
                    ip: str(data.ip),
                    city: str(data.city),
                    country: str(data.country),
                    org: str(data.connection && data.connection.isp)
                };
            }).catch(function () {
                // 备用数据源
                return QA.fetchJSON('https://ipapi.co/json/', { timeout: 8000 }).then(function (data) {
                    if (!utils.isPlainObject(data) || data.error || !str(data.ip)) throw new Error('ipapi error');
                    return { ip: str(data.ip), city: str(data.city), country: str(data.country_name), org: str(data.org) };
                });
            }).then(function (normalized) {
                self.render(normalized);
                self.loaded = true;
                store.setJSON('qaIpCache', { savedAt: Date.now(), data: normalized });
            }).catch(function () {
                setText('ipAddress', '查询失败');
                setText('ipRegion', '--');
                setText('ipIsp', '--');
            }).finally(function () {
                self.loading = false;
            });
        },
        render: function (data) {
            setText('ipAddress', data.ip || '--');
            var region = [data.city, data.country].filter(Boolean).join(', ');
            setText('ipRegion', region || '--');
            setText('ipIsp', data.org || '--');
        }
    };

    /* ======================================================================
       闭关时长（页面运行时长）
       ====================================================================== */

    function initUptime() {
        var startTime = Date.now();
        function pad(n) { return n < 10 ? '0' + n : String(n); }
        function update() {
            var elapsed = Math.max(0, Math.floor((Date.now() - startTime) / 1000));
            setText('uptimeDays', String(Math.floor(elapsed / 86400)));
            setText('uptimeHours', pad(Math.floor((elapsed % 86400) / 3600)));
            setText('uptimeMins', pad(Math.floor((elapsed % 3600) / 60)));
            setText('uptimeSecs', pad(elapsed % 60));
        }
        update();
        window.setInterval(update, 1000);
    }

    /* ======================================================================
       灵符（备忘录）
       ====================================================================== */

    function initNotes() {
        var area = $('#notesArea');
        var saveBtn = $('#saveNotes');
        var clearBtn = $('#clearNotes');
        var status = $('#notesStatus');
        if (!area) return;
        var autosaveTimer = null;

        var saved = store.get('spiritNotes', '');
        area.value = typeof saved === 'string' ? saved.slice(0, 5000) : '';

        function feedback(text) {
            if (status) status.textContent = text;
        }

        function save(silent) {
            var ok = store.set('spiritNotes', area.value.slice(0, 5000));
            if (!ok) {
                feedback('保存失败：本地存储不可用');
                if (!silent) QA.toast('保存失败：本地存储不可用', 'error');
                return false;
            }
            feedback(silent ? '已自动保存' : '已保存');
            return true;
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', function () {
                if (save(false)) {
                    saveBtn.textContent = '已保存';
                    window.setTimeout(function () { saveBtn.textContent = '保存'; }, 1500);
                }
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', function () {
                QA.confirm('确定要清空灵符内容吗？', { danger: true, confirmText: '清空' }).then(function (ok) {
                    if (!ok) return;
                    area.value = '';
                    store.remove('spiritNotes');
                    feedback('已清空');
                });
            });
        }

        area.addEventListener('input', function () {
            feedback('');
            if (autosaveTimer) window.clearTimeout(autosaveTimer);
            autosaveTimer = window.setTimeout(function () { save(true); }, 800);
        });

        window.addEventListener('pagehide', function () { save(true); });

        // Ctrl / Cmd + S 保存
        area.addEventListener('keydown', function (event) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
                event.preventDefault();
                save(false);
            }
        });
    }

    /* ======================================================================
       炼金阵 · 单位换算
       ====================================================================== */

    var CONVERTERS = {
        'px-rem': { label: 'px', fn: function (v) { return (v / 16).toFixed(4) + 'rem'; } },
        'rem-px': { label: 'rem', fn: function (v) { return (v * 16).toFixed(0) + 'px'; } },
        'deg-rad': { label: '°', fn: function (v) { return (v * Math.PI / 180).toFixed(4) + 'rad'; } },
        'rad-deg': { label: 'rad', fn: function (v) { return (v * 180 / Math.PI).toFixed(2) + '°'; } },
        'c-f': { label: '°C', fn: function (v) { return ((v * 9 / 5) + 32).toFixed(1) + '°F'; } },
        'f-c': { label: '°F', fn: function (v) { return ((v - 32) * 5 / 9).toFixed(1) + '°C'; } },
        'km-mi': { label: 'km', fn: function (v) { return (v * 0.621371).toFixed(3) + 'mi'; } },
        'mi-km': { label: 'mi', fn: function (v) { return (v * 1.60934).toFixed(3) + 'km'; } },
        'kg-lb': { label: 'kg', fn: function (v) { return (v * 2.20462).toFixed(3) + 'lb'; } },
        'lb-kg': { label: 'lb', fn: function (v) { return (v * 0.453592).toFixed(3) + 'kg'; } },
        'm-ft': { label: 'm', fn: function (v) { return (v * 3.28084).toFixed(3) + 'ft'; } },
        'ft-m': { label: 'ft', fn: function (v) { return (v * 0.3048).toFixed(3) + 'm'; } },
        'b-kb': { label: 'B', fn: function (v) { return (v / 1024).toFixed(3) + 'KB'; } },
        'kb-b': { label: 'KB', fn: function (v) { return (v * 1024).toFixed(0) + 'B'; } },
        'mb-gb': { label: 'MB', fn: function (v) { return (v / 1024).toFixed(3) + 'GB'; } },
        'gb-mb': { label: 'GB', fn: function (v) { return (v * 1024).toFixed(0) + 'MB'; } }
    };

    function convertRadix(raw, type, resultEl) {
        var text = raw.trim();
        var ok = false, out = '';
        if (type === 'dec-hex') {
            ok = /^\d{1,64}$/.test(text);
            if (ok) out = BigInt(text).toString(16).toUpperCase() + 'h';
        } else if (type === 'hex-dec') {
            ok = /^[0-9a-fA-F]{1,64}$/.test(text);
            if (ok) out = BigInt('0x' + text).toString(10);
        } else if (type === 'dec-bin') {
            ok = /^\d{1,64}$/.test(text);
            if (ok) out = BigInt(text).toString(2);
        } else if (type === 'bin-dec') {
            ok = /^[01]{1,64}$/.test(text);
            if (ok) out = BigInt('0b' + text).toString(10);
        }
        if (!ok) {
            resultEl.textContent = type.indexOf('dec-') === 0 ? '请输入有效的非负整数' : (type === 'hex-dec' ? '请输入有效的十六进制数（0-9, A-F）' : '请输入有效的二进制数（0 或 1）');
            return;
        }
        var prefix = { 'dec-hex': text + ' (10进制)', 'hex-dec': text + 'h (16进制)', 'dec-bin': text + ' (10进制)', 'bin-dec': text + ' (2进制)' }[type];
        resultEl.textContent = prefix + ' = ' + out;
    }

    function initConverter() {
        var tabs = $$('.converter-tab');
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
                $$('.converter-panel').forEach(function (panel) { panel.classList.remove('active'); });
                var panel = document.getElementById(tab.dataset.tab + 'Panel');
                if (panel) panel.classList.add('active');
            });
        });

        var input = $('#convertInput');
        var type = $('#convertType');
        var result = $('#convertResult');
        if (!input || !type || !result) return;

        function updateInputMode() {
            var t = type.value;
            var isRadix = t === 'dec-hex' || t === 'hex-dec' || t === 'dec-bin' || t === 'bin-dec';
            input.inputMode = isRadix ? 'text' : 'decimal';
            input.classList.toggle('is-text', isRadix);
        }

        function convert() {
            var t = type.value;
            if (t === 'dec-hex' || t === 'hex-dec' || t === 'dec-bin' || t === 'bin-dec') {
                convertRadix(input.value || '', t, result);
                return;
            }
            var converter = CONVERTERS[t];
            if (!converter) return;
            var raw = (input.value || '').trim();
            var value = parseFloat(raw);
            if (!raw || !Number.isFinite(value)) {
                result.textContent = '请输入有效数值';
                return;
            }
            result.textContent = raw + converter.label + ' = ' + converter.fn(value);
        }

        input.addEventListener('input', convert);
        type.addEventListener('change', function () {
            updateInputMode();
            convert();
        });
        updateInputMode();
        convert();
    }

    /* ======================================================================
       炼金阵 · 计算器（递归下降解析，替代不安全的 eval）
       ====================================================================== */

    function evaluateExpression(expression) {
        var s = expression.replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/');
        if (!s) throw new Error('empty');
        if (s.length > 120) throw new Error('too long');
        if (!/^[0-9+\-*/().]+$/.test(s)) throw new Error('bad char');

        var pos = 0;
        function peek() { return s.charAt(pos); }
        function parseExpression() {
            var value = parseTerm();
            while (peek() === '+' || peek() === '-') {
                var op = s.charAt(pos++);
                var right = parseTerm();
                value = op === '+' ? value + right : value - right;
            }
            return value;
        }
        function parseTerm() {
            var value = parseUnary();
            while (peek() === '*' || peek() === '/') {
                var op = s.charAt(pos++);
                var right = parseUnary();
                value = op === '*' ? value * right : value / right;
            }
            return value;
        }
        function parseUnary() {
            if (peek() === '+') { pos++; return parseUnary(); }
            if (peek() === '-') { pos++; return -parseUnary(); }
            return parsePrimary();
        }
        function parsePrimary() {
            var ch = peek();
            if (ch === '(') {
                pos++;
                var value = parseExpression();
                if (peek() !== ')') throw new Error('paren');
                pos++;
                return value;
            }
            var start = pos;
            while (pos < s.length && /[0-9.]/.test(s.charAt(pos))) pos++;
            if (pos === start) throw new Error('unexpected');
            var num = Number(s.slice(start, pos));
            if (!Number.isFinite(num)) throw new Error('number');
            return num;
        }

        var result = parseExpression();
        if (pos !== s.length) throw new Error('trailing');
        if (!Number.isFinite(result)) throw new Error('infinite');
        return result;
    }

    function initCalculator() {
        var display = $('#calcDisplay');
        var keypad = $('.calculator-buttons');
        if (!display || !keypad) return;
        var expression = '';
        var evaluated = false;
        var errorState = false;

        function render() {
            display.value = expression;
        }
        function clearAll() {
            expression = '';
            evaluated = false;
            errorState = false;
            render();
        }
        function inputKey(key) {
            if (errorState) {
                if (!/[0-9.(]/.test(key)) return;
                expression = '';
                evaluated = false;
                errorState = false;
            } else if (evaluated) {
                if (/[0-9.(]/.test(key)) expression = '';
                evaluated = false;
            }
            if (expression.length >= 100) return;
            expression += key;
            render();
        }
        function backspace() {
            if (errorState) { clearAll(); return; }
            if (evaluated) { evaluated = false; }
            expression = expression.slice(0, -1);
            render();
        }
        function equals() {
            if (!expression) return;
            try {
                var result = evaluateExpression(expression);
                var formatted = Number.isInteger(result) ? String(result) : String(parseFloat(result.toFixed(8)));
                expression = formatted;
                evaluated = true;
                errorState = false;
                render();
            } catch (err) {
                expression = 'Error';
                evaluated = false;
                errorState = true;
                render();
            }
        }

        keypad.addEventListener('click', function (event) {
            var btn = event.target.closest('button[data-key], button[data-action]');
            if (!btn) return;
            if (btn.dataset.action === 'clear') { clearAll(); return; }
            if (btn.dataset.action === 'backspace') { backspace(); return; }
            if (btn.dataset.action === 'equals') { equals(); return; }
            if (btn.dataset.key) inputKey(btn.dataset.key);
        });
    }

    QA.register('tools', function () {
        wisdom.init();
        ipInfo.init();
        initUptime();
        initNotes();
        initConverter();
        initCalculator();
    });
})(window, document);
