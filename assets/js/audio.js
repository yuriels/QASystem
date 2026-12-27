/* ==========================================================================
   量子飞升系统 · 音律阵（本地音频播放 + 频谱可视化）
   - 修复原版每次换歌都重复 createMediaElementSource 导致报错的问题
   - 支持多文件播放列表、上一首 / 下一首、播放结束自动切歌
   - 中央律动波：Wallpaper Engine 环境下跟随系统音频，否则跟随本地播放
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var $ = QA.$;
    var el = QA.el;

    var BAR_COUNT = 16;
    var CENTER_BARS = 32;

    var audio, fileInput, playBtn, prevBtn, nextBtn, nowPlaying, viz, centerCanvas, centerCtx;
    var bars = [];
    var playlist = [];
    var currentIndex = 0;
    var isPlaying = false;
    var enabled = true;
    var wallpaperRegistered = false;

    var audioCtx = null;
    var analyser = null;
    var freqData = null;
    var rafId = null;

    /* ---------------- 播放器 ---------------- */

    function updateTransport() {
        var hasTracks = playlist.length > 0;
        if (playBtn) playBtn.disabled = false;
        if (prevBtn) prevBtn.disabled = !hasTracks || playlist.length < 2;
        if (nextBtn) nextBtn.disabled = !hasTracks || playlist.length < 2;
        if (nowPlaying && !hasTracks) {
            nowPlaying.textContent = '未选择音频';
            nowPlaying.title = '';
        }
    }

    function setPlayingState(playing) {
        isPlaying = playing;
        if (playBtn) {
            playBtn.textContent = playing ? '⏸' : '▶';
            playBtn.setAttribute('aria-label', playing ? '暂停' : '播放');
        }
        if (playing) startVisualLoop();
        else resetBars();
    }

    function resetBars() {
        bars.forEach(function (bar) {
            bar.style.height = '4px';
            bar.classList.remove('active');
        });
        if (centerCtx && centerCanvas) centerCtx.clearRect(0, 0, centerCanvas.width, centerCanvas.height);
    }

    function ensureAudioGraph() {
        if (audioCtx) {
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
            return;
        }
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        try {
            audioCtx = new Ctx();
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64;
            freqData = new Uint8Array(analyser.frequencyBinCount);
            var source = audioCtx.createMediaElementSource(audio);
            source.connect(analyser);
            analyser.connect(audioCtx.destination);
        } catch (err) {
            console.warn('[QA] 音频可视化初始化失败，将仅播放声音', err);
            audioCtx = null;
            analyser = null;
        }
    }

    function updateNowPlaying() {
        if (!nowPlaying) return;
        if (!playlist.length) {
            nowPlaying.textContent = '未选择音频';
            nowPlaying.title = '';
            return;
        }
        var track = playlist[currentIndex];
        nowPlaying.textContent = '♪ ' + (currentIndex + 1) + '/' + playlist.length + ' · ' + track.name;
        nowPlaying.title = track.name;
    }

    function loadTrack(index, autoplay) {
        if (!playlist.length) return;
        currentIndex = ((index % playlist.length) + playlist.length) % playlist.length;
        audio.src = playlist[currentIndex].url;
        updateNowPlaying();
        updateTransport();
        if (autoplay) play();
    }

    function play() {
        if (!playlist.length) {
            QA.toast('请先上传音频文件', 'warning');
            return;
        }
        ensureAudioGraph();
        var promise = audio.play();
        if (promise && typeof promise.catch === 'function') {
            promise.catch(function (err) {
                console.warn('[QA] 播放失败', err);
                setPlayingState(false);
                QA.toast('无法播放该音频文件', 'error');
            });
        }
    }

    function pause() {
        audio.pause();
    }

    function clearPlaylist() {
        playlist.forEach(function (track) { URL.revokeObjectURL(track.url); });
        playlist = [];
    }

    function onFilesSelected(fileList) {
        var files = Array.prototype.slice.call(fileList || []);
        var audios = files.filter(function (file) {
            return (file.type && file.type.indexOf('audio/') === 0) || /\.(mp3|wav|ogg|flac|m4a|aac|opus|webm)$/i.test(file.name || '');
        });
        if (!audios.length) {
            QA.toast('请选择音频文件（mp3 / wav / ogg / flac / m4a 等）', 'warning');
            return;
        }
        if (audios.length > 50) {
            audios = audios.slice(0, 50);
            QA.toast('单次最多载入 50 首，已取前 50 首', 'warning');
        }
        audio.pause();
        clearPlaylist();
        audios.forEach(function (file) {
            playlist.push({ name: file.name, url: URL.createObjectURL(file) });
        });
        loadTrack(0, false);
        QA.toast('已载入 ' + playlist.length + ' 首音频');
    }

    /* ---------------- 可视化 ---------------- */

    function updateBars(data) {
        for (var i = 0; i < bars.length; i++) {
            var idx = Math.floor(i * data.length / bars.length) % data.length;
            var value = data[idx] || 0;
            bars[i].style.height = Math.max(4, (value / 255) * 50) + 'px';
            bars[i].classList.toggle('active', value > 200);
        }
    }

    function readPalette() {
        var style = window.getComputedStyle(document.documentElement);
        return {
            accent: (style.getPropertyValue('--accent-rgb') || '143, 212, 255').trim(),
            accent2: (style.getPropertyValue('--accent-2-rgb') || '240, 201, 135').trim()
        };
    }

    var palette = readPalette();
    QA.on('theme:change', function () { palette = readPalette(); });

    function drawCenter(data, barCount) {
        if (!centerCtx || !centerCanvas) return;
        var width = centerCanvas.width;
        var height = centerCanvas.height;
        var barWidth = width / barCount - 2;
        centerCtx.clearRect(0, 0, width, height);
        for (var i = 0; i < barCount; i++) {
            var idx = data.length > 0 ? Math.floor(i * data.length / barCount) : 0;
            var value = data[idx] || 0;
            var barHeight = (value / 255) * height * 0.9;
            var gradient = centerCtx.createLinearGradient(0, height, 0, height - barHeight);
            gradient.addColorStop(0, 'rgba(' + palette.accent + ', 0.3)');
            gradient.addColorStop(0.5, 'rgba(' + palette.accent + ', 0.7)');
            gradient.addColorStop(1, 'rgba(' + palette.accent2 + ', 0.9)');
            centerCtx.fillStyle = gradient;
            centerCtx.fillRect(i * (barWidth + 2), height - barHeight, barWidth, barHeight);
        }
    }

    function startVisualLoop() {
        if (rafId) return;
        var step = function () {
            if (!isPlaying) {
                rafId = null;
                return;
            }
            if (analyser && freqData) {
                analyser.getByteFrequencyData(freqData);
                updateBars(freqData);
                if (enabled && !wallpaperRegistered) drawCenter(freqData, CENTER_BARS);
            }
            rafId = window.requestAnimationFrame(step);
        };
        rafId = window.requestAnimationFrame(step);
    }

    function registerWallpaperAudio() {
        if (typeof window.wallpaperRegisterAudioListener !== 'function') return;
        try {
            window.wallpaperRegisterAudioListener(function (audioArray) {
                if (!enabled || isPlaying || !audioArray || !audioArray.length) return;
                updateBars(audioArray);
                drawCenter(audioArray, CENTER_BARS);
            });
            wallpaperRegistered = true;
        } catch (err) {
            console.warn('[QA] Wallpaper Engine 音频监听不可用', err);
        }
    }

    function init() {
        audio = $('#audioPlayer');
        fileInput = $('#audioFile');
        playBtn = $('#playBtn');
        prevBtn = $('#prevBtn');
        nextBtn = $('#nextBtn');
        nowPlaying = $('#nowPlaying');
        viz = $('#audioViz');
        centerCanvas = $('#audioCanvas');
        centerCtx = centerCanvas ? centerCanvas.getContext('2d') : null;
        if (!audio) return;

        if (viz) {
            QA.clear(viz);
            bars = [];
            for (var i = 0; i < BAR_COUNT; i++) {
                var bar = el('div', { class: 'audio-bar', style: { height: '4px' } });
                viz.appendChild(bar);
                bars.push(bar);
            }
        }

        enabled = QA.settings.get().audioVisualizerEnabled !== false;
        registerWallpaperAudio();
        updateTransport();

        if (fileInput) {
            fileInput.addEventListener('change', function (event) {
                onFilesSelected(event.target.files);
                event.target.value = '';
            });
        }
        if (playBtn) {
            playBtn.addEventListener('click', function () {
                if (isPlaying) pause();
                else play();
            });
        }
        if (prevBtn) {
            prevBtn.addEventListener('click', function () {
                if (playlist.length) loadTrack(currentIndex - 1, isPlaying);
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', function () {
                if (playlist.length) loadTrack(currentIndex + 1, isPlaying);
            });
        }

        audio.addEventListener('play', function () { setPlayingState(true); });
        audio.addEventListener('pause', function () { setPlayingState(false); });
        audio.addEventListener('ended', function () {
            if (playlist.length > 1) loadTrack(currentIndex + 1, true);
            else setPlayingState(false);
        });
        audio.addEventListener('error', function () {
            if (!audio.src) return;
            setPlayingState(false);
            QA.toast('音频加载失败，可能格式不受支持', 'error');
        });

        window.addEventListener('pagehide', clearPlaylist);
    }

    QA.on('audioviz:change', function (value) {
        enabled = value !== false;
        var container = $('#audioVisualizerContainer');
        if (container) container.classList.toggle('active', enabled);
        if (!enabled) resetBars();
    });

    QA.register('audio', init);
})(window, document);
