/* ==========================================================================
   量子飞升系统 · 视觉特效
   1. 氛围特效（无 / 星尘 / 八卦阵 / 赛博地脉 / 数据飞升 / 星云 / 量子波纹）
      —— 全部绘制在透明画布上叠加于壁纸之上，不再遮挡照片
   2. 灵力波形（CPU / RAM / GPU 三块画布共用一个 requestAnimationFrame）
   所有颜色实时读取当前色调的 CSS 变量，切换壁纸/色调后立即生效
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var $ = QA.$;

    function readThemeColors() {
        var style = window.getComputedStyle(document.documentElement);
        function v(name, fallback) {
            var value = style.getPropertyValue(name);
            return value ? value.trim() : fallback;
        }
        return {
            accent: v('--accent', '#8FD4FF'),
            accent2: v('--accent-2', '#F0C987'),
            accentRgb: v('--accent-rgb', '143, 212, 255'),
            accent2Rgb: v('--accent-2-rgb', '240, 201, 135')
        };
    }

    function rgba(rgb, alpha) {
        return 'rgba(' + rgb + ', ' + alpha + ')';
    }

    /* ======================================================================
       一、氛围特效
       ====================================================================== */

    var bg = {
        canvas: null,
        ctx: null,
        gridBg: null,
        W: 0,
        H: 0,
        dpr: 1,
        name: 'none',
        speed: 1,
        density: 2,
        time: 0,
        lastTs: 0,
        rafId: null,
        running: false,
        colors: readThemeColors(),
        particles: [],
        sprites: {},
        stars: null,
        resizeBound: false
    };

    var CANVAS_EFFECTS = ['dust', 'bagua', 'leylines', 'ascension', 'nebula', 'wave'];

    function ensureCanvas() {
        if (bg.canvas) return;
        bg.gridBg = $('#gridBg');
        bg.canvas = document.createElement('canvas');
        bg.canvas.className = 'bg-canvas';
        bg.canvas.id = 'bgCanvas';
        bg.canvas.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(bg.canvas, document.body.firstChild);
        bg.ctx = bg.canvas.getContext('2d');
        bg.canvas.style.display = 'none';
        resizeBgCanvas();
        if (!bg.resizeBound) {
            window.addEventListener('resize', resizeBgCanvas);
            bg.resizeBound = true;
        }
    }

    function resizeBgCanvas() {
        if (!bg.canvas) return;
        bg.dpr = Math.min(window.devicePixelRatio || 1, 2);
        bg.W = window.innerWidth;
        bg.H = window.innerHeight;
        bg.canvas.width = Math.max(1, Math.round(bg.W * bg.dpr));
        bg.canvas.height = Math.max(1, Math.round(bg.H * bg.dpr));
        bg.ctx.setTransform(bg.dpr, 0, 0, bg.dpr, 0, 0);
        if (bg.running && !QA.reducedMotion()) drawBgFrame(0);
    }

    function clearParticles() {
        bg.particles = [];
        bg.stars = null;
    }

    /* ---------- 星尘：缓慢上浮的微光尘埃 ---------- */

    function drawDust(t, dt) {
        var ctx = bg.ctx, w = bg.W, h = bg.H, c = bg.colors;
        var target = 26 * bg.density;
        var step = dt * 60;
        var i;

        while (bg.particles.length < target) {
            bg.particles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 0.6 + Math.random() * 1.8,
                phase: Math.random() * Math.PI * 2,
                speed: 0.15 + Math.random() * 0.35,
                drift: (Math.random() - 0.5) * 0.15,
                twinkle: 0.5 + Math.random() * 1.5,
                warm: Math.random() > 0.72
            });
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < bg.particles.length; i++) {
            var p = bg.particles[i];
            p.y -= p.speed * bg.speed * step;
            p.x += (Math.sin(t * 0.4 + p.phase) * 0.25 + p.drift) * bg.speed * step;
            if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
            if (p.x < -12) p.x = w + 12;
            else if (p.x > w + 12) p.x = -12;

            var pulse = 0.45 + 0.55 * Math.sin(t * p.twinkle + p.phase);
            var alpha = 0.16 + 0.4 * Math.max(0, pulse);
            var rgb = p.warm ? c.accent2Rgb : c.accentRgb;
            var glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
            glow.addColorStop(0, rgba(rgb, alpha));
            glow.addColorStop(1, rgba(rgb, 0));
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    /* ---------- 八卦阵（细线版，叠在壁纸上） ---------- */

    function drawBagua(t) {
        var ctx = bg.ctx, w = bg.W, h = bg.H;
        var cx = w / 2, cy = h / 2;
        var minSide = Math.min(w, h);
        var c = bg.colors;
        var i;

        ctx.lineWidth = 1;

        // 外圈 8 段弧
        var outerR = minSide * 0.35;
        ctx.strokeStyle = rgba(c.accentRgb, 0.22);
        for (i = 0; i < 8; i++) {
            var a = (i / 8) * Math.PI * 2 + t * 0.5;
            ctx.beginPath();
            ctx.arc(cx, cy, outerR, a, a + Math.PI * 0.2);
            ctx.stroke();
        }

        // 内圈 6 段弧
        var innerR = minSide * 0.25;
        ctx.strokeStyle = rgba(c.accent2Rgb, 0.28);
        for (i = 0; i < 6; i++) {
            var b = (i / 6) * Math.PI * 2 - t * 0.3;
            ctx.beginPath();
            ctx.arc(cx, cy, innerR, b, b + Math.PI * 0.25);
            ctx.stroke();
        }

        // 中心：一圈极细的光环 + 很淡的光晕（不遮挡照片主体）
        var centerR = minSide * 0.1;
        ctx.save();
        ctx.translate(cx, cy);
        var gradient = ctx.createRadialGradient(0, 0, centerR * 0.4, 0, 0, centerR * 1.6);
        gradient.addColorStop(0, rgba(c.accentRgb, 0.1));
        gradient.addColorStop(1, rgba(c.accentRgb, 0));
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, centerR * 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(c.accentRgb, 0.4);
        ctx.beginPath();
        ctx.arc(0, 0, centerR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(t * 0.2);
        ctx.strokeStyle = rgba(c.accent2Rgb, 0.32);
        ctx.beginPath();
        ctx.arc(0, 0, centerR * 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 八卦符号
        var trigrams = ['☰', '☵', '☶', '☴', '☲', '☱', '☳', '☷'];
        ctx.font = '16px monospace';
        ctx.fillStyle = rgba(c.accentRgb, 0.42);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        var textR = minSide * 0.3;
        for (i = 0; i < 8; i++) {
            var angle = (i / 8) * Math.PI * 2 + t * 0.5;
            ctx.fillText(trigrams[i], cx + Math.cos(angle) * textR, cy + Math.sin(angle) * textR);
        }
        ctx.textAlign = 'start';
        ctx.textBaseline = 'alphabetic';
    }

    /* ---------- 赛博地脉 ---------- */

    function drawLeyLines(t, dt) {
        var ctx = bg.ctx, w = bg.W, h = bg.H;
        var c = bg.colors;
        var target = 20 * bg.density;
        var step = dt * 60; // 把「每帧」的速度换算为与帧率无关
        var i;

        while (bg.particles.length < target) {
            bg.particles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                px: 0,
                py: 0,
                angle: Math.random() * Math.PI * 2,
                speed: 0.5 + Math.random() * 1,
                life: Math.random(), // 错开生命周期，避免同时消失
                nodePhase: Math.random() * Math.PI * 2
            });
        }

        ctx.lineWidth = 1.2;
        for (i = bg.particles.length - 1; i >= 0; i--) {
            var p = bg.particles[i];
            p.px = p.x;
            p.py = p.y;
            p.x += Math.cos(p.angle) * p.speed * bg.speed * step;
            p.y += Math.sin(p.angle) * p.speed * bg.speed * step;
            p.life -= 0.003 * step;
            if (Math.random() < 0.02 * step) p.angle += (Math.random() - 0.5) * 0.5;

            if (p.life <= 0 || p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) {
                p.life = 1;
                p.x = Math.random() * w;
                p.y = Math.random() * h;
                p.px = p.x;
                p.py = p.y;
                p.angle = Math.random() * Math.PI * 2;
            }

            var tailX = p.x - Math.cos(p.angle) * 14;
            var tailY = p.y - Math.sin(p.angle) * 14;
            var grad = ctx.createLinearGradient(tailX, tailY, p.x, p.y);
            grad.addColorStop(0, rgba(c.accent2Rgb, 0));
            grad.addColorStop(1, rgba(c.accent2Rgb, p.life * 0.65));
            ctx.strokeStyle = grad;
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();

            var glow = 0.5 + Math.sin(t * 3 + p.nodePhase) * 0.5;
            ctx.fillStyle = rgba(c.accentRgb, p.life * glow * 0.85);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    /* ---------- 数据飞升 ---------- */

    function drawAscension(t, dt) {
        var ctx = bg.ctx, w = bg.W, h = bg.H;
        var c = bg.colors;
        var target = 45 * bg.density;
        var step = dt * 60;
        var i;

        if (!bg.sprites.glow) {
            var sprite = document.createElement('canvas');
            sprite.width = 64;
            sprite.height = 64;
            var sctx = sprite.getContext('2d');
            var g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
            g.addColorStop(0, rgba(c.accent2Rgb, 0.9));
            g.addColorStop(0.45, rgba(c.accent2Rgb, 0.3));
            g.addColorStop(1, rgba(c.accent2Rgb, 0));
            sctx.fillStyle = g;
            sctx.fillRect(0, 0, 64, 64);
            bg.sprites.glow = sprite;
        }

        while (bg.particles.length < target) {
            bg.particles.push({
                x: Math.random() * w,
                y: Math.random() * (h + 40) - 20,
                char: D.ascensionChars[Math.floor(Math.random() * D.ascensionChars.length)],
                speed: 0.5 + Math.random() * 1.5,
                size: 12 + Math.random() * 12,
                opacity: 0.3 + Math.random() * 0.7,
                sway: Math.random() * Math.PI * 2
            });
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (i = 0; i < bg.particles.length; i++) {
            var p = bg.particles[i];
            p.y -= p.speed * bg.speed * step;
            p.sway += 0.02 * step;
            p.x += Math.sin(p.sway) * 0.3 * step;
            if (p.y < -24) {
                p.y = h + 24;
                p.x = Math.random() * w;
            }
            var r = p.size * 1.8;
            ctx.globalAlpha = p.opacity * 0.6;
            ctx.drawImage(bg.sprites.glow, p.x - r, p.y - r, r * 2, r * 2);
            ctx.fillStyle = c.accent2;
            ctx.font = p.size + 'px "Ma Shan Zheng", serif';
            ctx.fillText(p.char, p.x, p.y);
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = 'start';
        ctx.textBaseline = 'alphabetic';
    }

    /* ---------- 星云 ---------- */

    function makeCloudSprite(rgb) {
        var canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        var sctx = canvas.getContext('2d');
        var g = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, rgba(rgb, 1));
        g.addColorStop(0.5, rgba(rgb, 0.3));
        g.addColorStop(1, rgba(rgb, 0));
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 128, 128);
        return canvas;
    }

    function drawNebula(t, dt) {
        var ctx = bg.ctx, w = bg.W, h = bg.H;
        var c = bg.colors;
        var target = 15 * bg.density;
        var step = dt * 60;
        var i;

        if (!bg.sprites.nebulaAccent || bg.sprites.nebulaTheme !== c.accentRgb) {
            bg.sprites.nebulaAccent = makeCloudSprite(c.accentRgb);
            bg.sprites.nebulaAccent2 = makeCloudSprite(c.accent2Rgb);
            bg.sprites.nebulaTheme = c.accentRgb;
        }

        while (bg.particles.length < target) {
            bg.particles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                radius: 100 + Math.random() * 200,
                color: Math.random() > 0.5 ? 'accent2' : 'accent',
                vx: (Math.random() - 0.5) * 0.2,
                vy: (Math.random() - 0.5) * 0.2,
                opacity: 0.05 + Math.random() * 0.09
            });
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < bg.particles.length; i++) {
            var p = bg.particles[i];
            p.x += p.vx * bg.speed * step;
            p.y += p.vy * bg.speed * step;
            if (p.x < -p.radius) p.x = w + p.radius;
            if (p.x > w + p.radius) p.x = -p.radius;
            if (p.y < -p.radius) p.y = h + p.radius;
            if (p.y > h + p.radius) p.y = -p.radius;

            ctx.globalAlpha = p.opacity;
            var sprite = p.color === 'accent' ? bg.sprites.nebulaAccent : bg.sprites.nebulaAccent2;
            ctx.drawImage(sprite, p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
        }
        ctx.restore();
        ctx.globalAlpha = 1;

        // 星星
        if (!bg.stars) {
            bg.stars = [];
            for (var s = 0; s < 90; s++) {
                bg.stars.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    size: Math.random() > 0.8 ? 1.5 : 1,
                    phase: Math.random() * Math.PI * 2,
                    speed: 0.5 + Math.random() * 1.5
                });
            }
        }
        for (i = 0; i < bg.stars.length; i++) {
            var star = bg.stars[i];
            var twinkle = Math.sin(t * star.speed + star.phase) * 0.3 + 0.7;
            ctx.fillStyle = 'rgba(255, 255, 255, ' + (twinkle * 0.5).toFixed(3) + ')';
            ctx.fillRect(star.x, star.y, star.size, star.size);
        }
    }

    /* ---------- 量子波纹 ---------- */

    function drawWave(t) {
        var ctx = bg.ctx, w = bg.W, h = bg.H;
        var c = bg.colors;
        var lines = 24 * bg.density;
        var i, x;

        ctx.lineWidth = 1;
        for (i = 0; i < lines; i++) {
            var y = (i / lines) * h;
            var amplitude = 20 + Math.sin(i * 0.5) * 15;
            var frequency = 0.01 + i * 0.001;
            ctx.beginPath();
            ctx.strokeStyle = rgba(c.accentRgb, 0.07 + Math.sin(i * 0.3 + t) * 0.035);
            for (x = 0; x <= w; x += 12) {
                var waveY = y + Math.sin(x * frequency + t * 2) * amplitude;
                if (x === 0) ctx.moveTo(x, waveY);
                else ctx.lineTo(x, waveY);
            }
            ctx.stroke();
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < 20; i++) {
            var px = w / 2 + Math.cos(t + i * 0.5) * (w * 0.3);
            var py = h / 2 + Math.sin(t * 1.3 + i * 0.7) * (h * 0.2);
            var size = 3 + Math.sin(t * 3 + i) * 2;
            var gradient = ctx.createRadialGradient(px, py, 0, px, py, size * 3);
            gradient.addColorStop(0, rgba(c.accentRgb, 0.55));
            gradient.addColorStop(0.5, rgba(c.accentRgb, 0.15));
            gradient.addColorStop(1, rgba(c.accentRgb, 0));
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(px, py, size * 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    var EFFECT_DRAWERS = {
        dust: drawDust,
        bagua: drawBagua,
        leylines: drawLeyLines,
        ascension: drawAscension,
        nebula: drawNebula,
        wave: drawWave
    };

    function drawBgFrame(dt) {
        if (!bg.ctx) return;
        bg.ctx.clearRect(0, 0, bg.W, bg.H);
        var drawer = EFFECT_DRAWERS[bg.name];
        if (drawer) drawer(bg.time, dt);
    }

    function bgLoop(ts) {
        if (!bg.running) return;
        var dt = bg.lastTs ? Math.min(0.05, (ts - bg.lastTs) / 1000) : 0.016;
        bg.lastTs = ts;
        bg.time += dt * bg.speed;
        drawBgFrame(dt);
        bg.rafId = window.requestAnimationFrame(bgLoop);
    }

    function stopBgLoop() {
        bg.running = false;
        if (bg.rafId) {
            window.cancelAnimationFrame(bg.rafId);
            bg.rafId = null;
        }
    }

    function applyBackground(params) {
        ensureCanvas();
        params = params || {};
        var nextName = params.name || 'none';
        var nextSpeed = typeof params.speed === 'number' ? params.speed : 1;
        var nextDensity = typeof params.density === 'number' ? params.density : 2;
        var sameEffect = nextName === bg.name && CANVAS_EFFECTS.indexOf(nextName) >= 0 && bg.canvas.style.display !== 'none';

        // 拖拽速度滑块 / 切换主题时只更新参数，不打断粒子
        if (sameEffect) {
            if (nextDensity !== bg.density) {
                bg.particles = [];
                bg.stars = null;
            }
            bg.speed = nextSpeed;
            bg.density = nextDensity;
            bg.colors = readThemeColors();
            bg.sprites.glow = null;
            bg.sprites.nebulaAccent = null;
            if (QA.reducedMotion()) {
                drawBgFrame(0);
            } else if (!bg.running) {
                bg.running = true;
                bg.lastTs = 0;
                bg.rafId = window.requestAnimationFrame(bgLoop);
            }
            return;
        }

        bg.name = nextName;
        bg.speed = nextSpeed;
        bg.density = nextDensity;
        bg.colors = readThemeColors();
        bg.sprites.glow = null;      // 主题变化后需要重建
        bg.sprites.nebulaAccent = null;

        // 清理旧特效
        stopBgLoop();
        bg.particles = [];
        bg.stars = null;
        bg.time = 0;
        bg.lastTs = 0;
        if (bg.gridBg) {
            CANVAS_EFFECTS.forEach(function (n) { bg.gridBg.classList.remove(n + '-effect'); });
        }
        bg.canvas.style.display = 'none';
        bg.ctx.clearRect(0, 0, bg.W, bg.H);

        if (CANVAS_EFFECTS.indexOf(bg.name) >= 0) {
            if (bg.gridBg) bg.gridBg.classList.add(bg.name + '-effect');
            bg.canvas.style.display = 'block';
            clearParticles();
            if (QA.reducedMotion()) {
                bg.time = 4;
                drawBgFrame(0);
            } else {
                bg.running = true;
                bg.rafId = window.requestAnimationFrame(bgLoop);
            }
        }
    }

    QA.on('background:change', function (params) { applyBackground(params); });
    QA.on('theme:change', function () {
        var current = QA.settings.get();
        applyBackground({ name: current.bgEffect, speed: current.effectSpeed, density: current.effectDensity });
        waveforms.refreshTheme();
    });
    QA.on('panels:change', function () { waveforms.invalidateSize(); });
    if (window.matchMedia) {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        var onMotionChange = function () {
            var current = QA.settings.get();
            applyBackground({ name: current.bgEffect, speed: current.effectSpeed, density: current.effectDensity });
        };
        if (mq.addEventListener) mq.addEventListener('change', onMotionChange);
        else if (mq.addListener) mq.addListener(onMotionChange);
    }

    /* ======================================================================
       二、灵力波形（ECG 心电图风格）
       ====================================================================== */

    function Waveform(canvasId, colorVar) {
        this.canvas = document.getElementById(canvasId);
        this.colorVar = colorVar; // '--accent' / '--accent-2' / '--ink'
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.points = [];
        this.maxPoints = 100;
        this.currentValue = 0;
        this.targetValue = 0;
        this.time = 0;
        this.pulsePhase = 0;
        this.cssWidth = 0;
        this.dpr = 1;
        this.cssHeight = 44;
        for (var i = 0; i < this.maxPoints; i++) this.points.push(0);
        this.refreshTheme();
        this.resize();
    }

    Waveform.prototype.refreshTheme = function () {
        var style = window.getComputedStyle(document.documentElement);
        this.color = (style.getPropertyValue(this.colorVar) || '#8FD4FF').trim();
    };

    Waveform.prototype.resize = function () {
        if (!this.canvas) return false;
        var width = this.canvas.clientWidth || (this.canvas.parentElement ? this.canvas.parentElement.clientWidth : 0);
        if (!width) return false;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (this.cssWidth === width && this.dpr === dpr) return false;
        this.cssWidth = width;
        this.dpr = dpr;
        this.canvas.width = Math.round(width * dpr);
        this.canvas.height = Math.round(this.cssHeight * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return true;
    };

    Waveform.prototype.isVisible = function () {
        return !!(this.canvas && this.canvas.offsetParent !== null);
    };

    Waveform.prototype.setValue = function (value) {
        this.targetValue = Math.max(0, Math.min(100, value));
        // 减少动态效果模式下不跑动画循环，仅在数值更新时补画一帧
        if (QA.reducedMotion()) this.step(0.016, false);
    };

    Waveform.prototype.step = function (dt) {
        if (!this.canvas) return;
        var visible = this.isVisible();
        if (!visible) return;
        this.resize();
        var frames = dt * 60;
        this.time += 0.15 * frames;
        this.pulsePhase += 0.25 * frames;
        this.currentValue += (this.targetValue - this.currentValue) * Math.min(1, 0.15 * frames);

        var amplitude = (this.currentValue / 100) * (this.cssHeight * 0.45);
        var newPoint = 0;
        newPoint += Math.sin(this.time * 0.8) * (amplitude * 0.25);
        newPoint += Math.sin(this.time * 2.5) * (amplitude * 0.15);
        newPoint += (Math.random() - 0.5) * amplitude * 0.8 * (this.currentValue / 100);
        if (Math.sin(this.pulsePhase) > 0.92) newPoint += amplitude * 1.2;
        if (this.currentValue > 30) {
            var spikeChance = ((this.currentValue - 30) / 100) * 0.25 * frames;
            if (Math.random() < spikeChance) newPoint += amplitude * (0.8 + Math.random() * 0.6);
        }
        if (this.currentValue > 50) newPoint += (Math.random() - 0.5) * amplitude * 0.4;
        this.points.shift();
        this.points.push(newPoint);
        this.draw();
    };

    Waveform.prototype.draw = function () {
        var ctx = this.ctx;
        var width = this.cssWidth;
        var height = this.cssHeight;
        var centerY = height / 2;
        var stepX = width / (this.maxPoints - 1);
        var i, x, y;

        ctx.clearRect(0, 0, width, height);

        var gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(0.3, this.color + '66');
        gradient.addColorStop(1, this.color);

        // 宽光晕
        ctx.beginPath();
        ctx.strokeStyle = this.color + '30';
        ctx.lineWidth = 4;
        ctx.lineJoin = 'bevel';
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        for (i = 0; i < this.points.length; i++) {
            x = i * stepX;
            y = centerY - this.points[i];
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // 主线
        ctx.beginPath();
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.8;
        ctx.lineJoin = 'bevel';
        ctx.shadowBlur = 8;
        for (i = 0; i < this.points.length; i++) {
            x = i * stepX;
            y = centerY - this.points[i];
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // 中线
        ctx.beginPath();
        ctx.strokeStyle = this.color + '1c';
        ctx.lineWidth = 1;
        ctx.shadowBlur = 0;
        ctx.moveTo(0, centerY);
        ctx.lineTo(width, centerY);
        ctx.stroke();
    };

    var waveforms = {
        list: [],
        lastTs: 0,
        rafId: null,
        init: function () {
            this.list = [
                new Waveform('wave-cpu', '--accent'),
                new Waveform('wave-ram', '--accent-2'),
                new Waveform('wave-gpu', '--ink')
            ];
            this.keys = ['cpu', 'ram', 'gpu'];
            if (this.list.some(function (w) { return w.canvas; }) && !QA.reducedMotion()) {
                var self = this;
                this.loop = function (ts) {
                    var dt = self.lastTs ? Math.min(0.05, (ts - self.lastTs) / 1000) : 0.016;
                    self.lastTs = ts;
                    for (var i = 0; i < self.list.length; i++) self.list[i].step(dt, false);
                    self.rafId = window.requestAnimationFrame(self.loop);
                };
                this.rafId = window.requestAnimationFrame(this.loop);
            }
        },
        setValues: function (values) {
            for (var i = 0; i < this.list.length; i++) {
                if (typeof values[this.keys[i]] === 'number') this.list[i].setValue(values[this.keys[i]]);
            }
        },
        refreshTheme: function () {
            this.list.forEach(function (w) { w.refreshTheme(); });
        },
        invalidateSize: function () {
            var self = this;
            window.requestAnimationFrame(function () {
                self.list.forEach(function (w) {
                    if (w.canvas && w.isVisible()) {
                        w.resize();
                        w.draw();
                    }
                });
            });
        }
    };

    QA.register('effects', function () {
        ensureCanvas();
        waveforms.init();
        var s = QA.settings.get();
        applyBackground({ name: s.bgEffect, speed: s.effectSpeed, density: s.effectDensity });
    });

    QA.waveforms = waveforms;
})(window, document);
