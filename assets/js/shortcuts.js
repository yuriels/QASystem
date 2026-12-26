/* ==========================================================================
   量子飞升系统 · 神行符（快捷方式）
   - 所有渲染都用 DOM API + textContent，杜绝 innerHTML 注入
   - 链接只允许 http / https 协议，拦截 javascript: / data: 等危险协议
   - 编辑 / 删除使用面板内表单与自定义确认框，不再依赖 prompt / confirm / alert
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var store = QA.store;
    var utils = QA.utils;
    var $ = QA.$;
    var el = QA.el;

    var KEY = 'customShortcuts';
    var MAX_SHORTCUTS = 24;
    var MAX_NAME = 15;

    var list = [];
    var editingId = null;

    /* ---------------- 数据 ---------------- */

    function cloneDefaults() {
        return D.DEFAULT_SHORTCUTS.map(function (s) {
            return { id: s.id, name: s.name, url: s.url, icon: s.icon };
        });
    }

    function sanitizeShortcut(raw) {
        if (!utils.isPlainObject(raw)) return null;
        if (typeof raw.name !== 'string' || typeof raw.url !== 'string') return null;
        var name = raw.name.trim().slice(0, MAX_NAME);
        var url = utils.safeHttpUrl(raw.url);
        if (!name || !url) return null;
        var icon = typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim().slice(0, 4) : '⚡';
        var id = (typeof raw.id === 'number' && Number.isFinite(raw.id)) ? raw.id : Date.now() + Math.floor(Math.random() * 1000);
        return { id: id, name: name, url: url, icon: icon };
    }

    function load() {
        var raw = store.getJSON(KEY, null, function (value) { return Array.isArray(value); });
        if (!raw) return cloneDefaults();
        var cleaned = raw.map(sanitizeShortcut).filter(Boolean).slice(0, MAX_SHORTCUTS);
        // 存档损坏（有内容但全部无效）时回退到默认列表；空数组代表用户主动清空
        if (raw.length > 0 && cleaned.length === 0) return cloneDefaults();
        return cleaned;
    }

    function persist() {
        if (!store.setJSON(KEY, list)) {
            QA.toast('保存失败：本地存储空间不足或被禁用', 'error');
            return false;
        }
        return true;
    }

    /* ---------------- 渲染 ---------------- */

    function openShortcut(url) {
        var safe = utils.safeHttpUrl(url);
        if (!safe) {
            QA.toast('链接无效，已拦截', 'error');
            return;
        }
        window.open(safe, '_blank', 'noopener,noreferrer');
    }

    function renderGrid() {
        var grid = $('#shortcutsGrid');
        if (!grid) return;
        QA.clear(grid);
        if (list.length === 0) {
            grid.appendChild(el('div', { class: 'empty-state', text: '暂无神行符，可在「系统设置 → 神行符」中添加', style: { 'grid-column': '1 / -1' } }));
            return;
        }
        list.forEach(function (item) {
            var btn = el('button', {
                type: 'button',
                class: 'shortcut-item',
                title: item.url,
                'aria-label': '打开 ' + item.name,
                dataset: { id: String(item.id) }
            }, [
                el('span', { class: 'shortcut-icon', 'aria-hidden': 'true', text: item.icon }),
                el('span', { class: 'shortcut-name', text: item.name })
            ]);
            btn.addEventListener('click', function () { openShortcut(item.url); });
            grid.appendChild(btn);
        });
    }

    function renderManager() {
        var manager = $('#shortcutsManager');
        if (!manager) return;
        QA.clear(manager);
        if (list.length === 0) {
            manager.appendChild(el('div', { class: 'empty-state', text: '暂无神行符' }));
            return;
        }
        list.forEach(function (item) {
            var actions = el('div', { class: 'shortcut-manager-actions' }, [
                el('button', { type: 'button', class: 'shortcut-manager-btn', text: '编辑', dataset: { action: 'edit', id: String(item.id) }, 'aria-label': '编辑 ' + item.name }),
                el('button', { type: 'button', class: 'shortcut-manager-btn delete', text: '删除', dataset: { action: 'delete', id: String(item.id) }, 'aria-label': '删除 ' + item.name })
            ]);
            var info = el('div', { class: 'shortcut-manager-info' }, [
                el('span', { class: 'shortcut-manager-icon', 'aria-hidden': 'true', text: item.icon }),
                el('div', { style: { 'min-width': '0' } }, [
                    el('div', { class: 'shortcut-manager-name', text: item.name }),
                    el('div', { class: 'shortcut-manager-url', text: item.url, title: item.url })
                ])
            ]);
            manager.appendChild(el('div', { class: 'shortcut-manager-item', dataset: { id: String(item.id) } }, [info, actions]));
        });
    }

    function renderAll() {
        renderGrid();
        renderManager();
    }

    /* ---------------- 添加 / 编辑表单 ---------------- */

    function formRefs() {
        return {
            name: $('#newShortcutName'),
            url: $('#newShortcutUrl'),
            icon: $('#newShortcutIcon'),
            addBtn: $('#addShortcutBtn'),
            cancelBtn: $('#cancelShortcutEdit'),
            actions: $('#shortcutEditActions'),
            error: $('#shortcutError')
        };
    }

    function showError(message) {
        var refs = formRefs();
        if (refs.error) refs.error.textContent = message || '';
    }

    function resetForm() {
        var refs = formRefs();
        editingId = null;
        if (refs.name) refs.name.value = '';
        if (refs.url) refs.url.value = '';
        if (refs.icon) refs.icon.value = '⚡';
        if (refs.addBtn) refs.addBtn.textContent = '添加';
        if (refs.actions) refs.actions.classList.remove('show');
        showError('');
    }

    function startEdit(id) {
        var item = list.filter(function (s) { return s.id === id; })[0];
        if (!item) return;
        var refs = formRefs();
        editingId = id;
        if (refs.name) refs.name.value = item.name;
        if (refs.url) refs.url.value = item.url;
        if (refs.icon) {
            if (D.SHORTCUT_ICONS.indexOf(item.icon) < 0) {
                refs.icon.appendChild(el('option', { value: item.icon, text: item.icon }));
            }
            refs.icon.value = item.icon;
        }
        if (refs.addBtn) refs.addBtn.textContent = '保存修改';
        if (refs.actions) refs.actions.classList.add('show');
        showError('');
        if (refs.name) refs.name.focus();
    }

    function submitForm() {
        var refs = formRefs();
        var name = refs.name ? refs.name.value.trim() : '';
        var rawUrl = refs.url ? refs.url.value.trim() : '';
        var icon = refs.icon ? refs.icon.value : '⚡';
        if (D.SHORTCUT_ICONS.indexOf(icon) < 0) icon = '⚡';

        if (!name) {
            showError('请输入名称');
            if (refs.name) refs.name.focus();
            return;
        }
        if (name.length > MAX_NAME) name = name.slice(0, MAX_NAME);
        var url = utils.safeHttpUrl(rawUrl);
        if (!url) {
            showError('请输入有效的网址，仅支持 http / https');
            if (refs.url) refs.url.focus();
            return;
        }

        if (editingId !== null) {
            var target = list.filter(function (s) { return s.id === editingId; })[0];
            if (target) {
                target.name = name;
                target.url = url;
                target.icon = icon;
            }
            if (persist()) {
                QA.toast('神行符已更新');
                resetForm();
                renderAll();
            }
            return;
        }

        if (list.length >= MAX_SHORTCUTS) {
            showError('最多只能添加 ' + MAX_SHORTCUTS + ' 个神行符');
            return;
        }
        list.push({ id: Date.now() + Math.floor(Math.random() * 1000), name: name, url: url, icon: icon });
        if (persist()) {
            QA.toast('神行符已添加');
            resetForm();
            renderAll();
        }
    }

    function handleManagerClick(event) {
        var btn = event.target.closest('button[data-action]');
        if (!btn) return;
        var id = Number(btn.dataset.id);
        if (btn.dataset.action === 'edit') {
            startEdit(id);
            return;
        }
        if (btn.dataset.action === 'delete') {
            var item = list.filter(function (s) { return s.id === id; })[0];
            if (!item) return;
            QA.confirm('确定要删除神行符「' + item.name + '」吗？', { danger: true, confirmText: '删除' }).then(function (ok) {
                if (!ok) return;
                list = list.filter(function (s) { return s.id !== id; });
                if (editingId === id) resetForm();
                if (persist()) {
                    QA.toast('神行符已删除');
                    renderAll();
                }
            });
        }
    }

    function init() {
        list = load();
        renderAll();

        var refs = formRefs();
        if (refs.addBtn) refs.addBtn.addEventListener('click', submitForm);
        if (refs.cancelBtn) refs.cancelBtn.addEventListener('click', resetForm);
        if (refs.name) {
            refs.name.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' && refs.url) refs.url.focus();
            });
            refs.name.addEventListener('input', function () { showError(''); });
        }
        if (refs.url) {
            refs.url.addEventListener('keydown', function (event) {
                if (event.key === 'Enter') submitForm();
            });
            refs.url.addEventListener('input', function () { showError(''); });
        }
        var manager = $('#shortcutsManager');
        if (manager) manager.addEventListener('click', handleManagerClick);
    }

    QA.register('shortcuts', init);
})(window, document);
