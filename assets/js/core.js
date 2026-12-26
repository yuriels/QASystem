/* ==========================================================================
   量子飞升系统 · 核心工具库
   提供：DOM 构建器、安全的 localStorage 封装、带超时的 fetch、事件总线、
         Toast 提示、确认对话框、模块注册表
   全部挂在 window.QA 命名空间下，不污染全局作用域
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA = window.QA || {};

    /* ------------------------------------------------------------------
       DOM 辅助
       ------------------------------------------------------------------ */

    function $(selector, root) {
        return (root || document).querySelector(selector);
    }

    function $$(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    var DOM_PROPS = {
        id: true, className: true, type: true, value: true, placeholder: true,
        title: true, checked: true, disabled: true, hidden: true, tabIndex: true,
        readOnly: true, selected: true, multiple: true, src: true, href: true
    };

    function appendChildren(parent, children) {
        if (children === null || children === undefined || children === false) return;
        if (Array.isArray(children)) {
            for (var i = 0; i < children.length; i++) appendChildren(parent, children[i]);
            return;
        }
        if (children && children.nodeType) {
            parent.appendChild(children);
        } else {
            parent.appendChild(document.createTextNode(String(children)));
        }
    }

    /**
     * 安全创建元素：所有文本都通过 textContent / 文本节点写入，
     * 不会像 innerHTML 那样把用户数据当成 HTML 解析。
     */
    function el(tag, attrs, children) {
        var node = document.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (key) {
                var value = attrs[key];
                if (value === null || value === undefined || value === false) return;
                if (key === 'class') {
                    node.className = value;
                } else if (key === 'text') {
                    node.textContent = value;
                } else if (key === 'dataset') {
                    Object.keys(value).forEach(function (k) { node.dataset[k] = value[k]; });
                } else if (key === 'on') {
                    Object.keys(value).forEach(function (evt) { node.addEventListener(evt, value[evt]); });
                } else if (key === 'style' && typeof value === 'object') {
                    Object.keys(value).forEach(function (k) { node.style.setProperty(k, value[k]); });
                } else if (DOM_PROPS[key]) {
                    node[key] = value;
                } else if (key === 'for') {
                    node.htmlFor = value;
                } else {
                    node.setAttribute(key, String(value));
                }
            });
        }
        appendChildren(node, children);
        return node;
    }

    function clear(node) {
        if (!node) return;
        while (node.firstChild) node.removeChild(node.firstChild);
    }

    /* ------------------------------------------------------------------
       安全的 localStorage 封装（隐私模式 / 配额溢出都不会抛错）
       ------------------------------------------------------------------ */

    var store = {
        get: function (key, fallback) {
            try {
                var value = window.localStorage.getItem(key);
                return value === null ? (fallback === undefined ? null : fallback) : value;
            } catch (e) {
                return fallback === undefined ? null : fallback;
            }
        },
        set: function (key, value) {
            try {
                window.localStorage.setItem(key, String(value));
                return true;
            } catch (e) {
                console.warn('[QA] 无法写入本地存储:', key, e && e.name);
                return false;
            }
        },
        getJSON: function (key, fallback, validate) {
            var raw = store.get(key, null);
            if (raw === null) return fallback;
            try {
                var parsed = JSON.parse(raw);
                if (validate && !validate(parsed)) return fallback;
                return parsed;
            } catch (e) {
                return fallback;
            }
        },
        setJSON: function (key, value) {
            try {
                return store.set(key, JSON.stringify(value));
            } catch (e) {
                return false;
            }
        },
        remove: function (key) {
            try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
        }
    };

    /* ------------------------------------------------------------------
       通用工具
       ------------------------------------------------------------------ */

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function toNumber(value, fallback) {
        var n = typeof value === 'number' ? value : parseFloat(value);
        return Number.isFinite(n) ? n : fallback;
    }

    function isPlainObject(value) {
        return !!value && typeof value === 'object' && !Array.isArray(value);
    }

    /**
     * 将用户输入规范化为 http(s) 链接；拒绝 javascript: / data: / file: 等危险协议。
     * 没有写协议时自动补全 https://；非法输入返回 null。
     */
    function safeHttpUrl(input) {
        if (typeof input !== 'string') return null;
        var raw = input.trim();
        if (!raw || raw.length > 500) return null;
        if (!/^[a-z][a-z0-9+.-]*:/i.test(raw)) raw = 'https://' + raw;
        try {
            var url = new URL(raw);
            if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
            if (!url.hostname) return null;
            return url.href;
        } catch (e) {
            return null;
        }
    }

    function isHttpUrl(input) {
        return safeHttpUrl(input) !== null;
    }

    /** 带超时与中止控制的 JSON 请求 */
    function fetchJSON(url, options) {
        options = options || {};
        var controller = new AbortController();
        var timer = setTimeout(function () { controller.abort(); }, options.timeout || 8000);
        var init = {
            method: 'GET',
            signal: controller.signal,
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            cache: options.cache || 'no-store'
        };
        if (options.headers) init.headers = options.headers;
        return fetch(url, init).then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        }).finally(function () {
            clearTimeout(timer);
        });
    }

    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    /* ------------------------------------------------------------------
       事件总线
       ------------------------------------------------------------------ */

    var listeners = Object.create(null);

    function on(event, handler) {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(handler);
        return function off() {
            listeners[event] = (listeners[event] || []).filter(function (fn) { return fn !== handler; });
        };
    }

    function emit(event, payload) {
        (listeners[event] || []).slice().forEach(function (fn) {
            try { fn(payload); } catch (err) { console.error('[QA] 事件处理出错: ' + event, err); }
        });
    }

    /* ------------------------------------------------------------------
       Toast 与确认对话框
       ------------------------------------------------------------------ */

    function toast(message, type, duration) {
        var region = $('#toastRegion');
        if (!region) return;
        var cls = 'toast' + (type === 'warning' ? ' warning' : type === 'error' ? ' error' : '');
        var node = el('div', { class: cls, text: String(message) });
        region.appendChild(node);
        while (region.children.length > 4) region.removeChild(region.firstChild);
        setTimeout(function () {
            node.classList.add('leaving');
            setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 280);
        }, duration || 2400);
    }

    function confirmDialog(message, options) {
        options = options || {};
        return new Promise(function (resolve) {
            var probe = document.createElement('dialog');
            if (typeof probe.showModal !== 'function') {
                resolve(window.confirm(message));
                return;
            }
            var dialog = el('dialog', { class: 'qa-dialog', 'aria-label': options.title || '确认操作' }, [
                el('p', { class: 'qa-dialog-message', text: message }),
                el('div', { class: 'qa-dialog-actions' }, [
                    el('button', { type: 'button', class: 'qa-dialog-btn', text: options.cancelText || '取消', dataset: { action: 'cancel' } }),
                    el('button', { type: 'button', class: 'qa-dialog-btn ' + (options.danger ? 'danger' : 'confirm'), text: options.confirmText || '确定', dataset: { action: 'ok' } })
                ])
            ]);
            var settled = false;
            function finish(result) {
                if (settled) return;
                settled = true;
                if (dialog.open) dialog.close();
                if (dialog.parentNode) dialog.parentNode.removeChild(dialog);
                resolve(result);
            }
            dialog.addEventListener('click', function (event) {
                var btn = event.target.closest('[data-action]');
                if (btn) finish(btn.dataset.action === 'ok');
            });
            dialog.addEventListener('cancel', function (event) {
                event.preventDefault();
                finish(false);
            });
            document.body.appendChild(dialog);
            dialog.showModal();
        });
    }

    /* ------------------------------------------------------------------
       模块注册表
       ------------------------------------------------------------------ */

    var modules = [];

    function register(name, init) {
        modules.push({ name: name, init: init });
    }

    function start() {
        modules.forEach(function (mod) {
            try {
                mod.init();
            } catch (err) {
                console.error('[QA] 模块初始化失败: ' + mod.name, err);
            }
        });
        document.body.classList.add('booted');
        emit('app:ready');
    }

    QA.$ = $;
    QA.$$ = $$;
    QA.el = el;
    QA.clear = clear;
    QA.store = store;
    QA.utils = {
        clamp: clamp,
        toNumber: toNumber,
        isPlainObject: isPlainObject,
        safeHttpUrl: safeHttpUrl,
        isHttpUrl: isHttpUrl
    };
    QA.fetchJSON = fetchJSON;
    QA.on = on;
    QA.emit = emit;
    QA.toast = toast;
    QA.confirm = confirmDialog;
    QA.register = register;
    QA.start = start;
    QA.reducedMotion = function () { return !!(motionQuery && motionQuery.matches); };
})(window, document);
