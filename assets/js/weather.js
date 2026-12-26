/* ==========================================================================
   量子飞升系统 · 天象监测（天气）
   数据源：Open-Meteo（免费、无需密钥）；城市名：OpenStreetMap Nominatim
   - 默认显示北京天气，不再一打开页面就弹出定位授权
   - 点击「定位」才请求浏览器地理位置，授权后记住位置
   - 结果缓存 10 分钟；网络失败时回退到最近一次缓存
   ========================================================================== */
(function (window, document) {
    'use strict';

    var QA = window.QA;
    var D = QA.data;
    var store = QA.store;
    var utils = QA.utils;
    var $ = QA.$;

    var LOCATION_KEY = 'qaWeatherLocation';
    var CACHE_KEY = 'qaWeatherCache';
    var CACHE_TTL = 10 * 60 * 1000;
    var REFRESH_INTERVAL = 10 * 60 * 1000;

    var location = loadLocation();
    var loading = false;

    function isValidCoords(lat, lon) {
        return Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
    }

    function loadLocation() {
        var saved = store.getJSON(LOCATION_KEY, null, function (v) {
            return utils.isPlainObject(v) && isValidCoords(v.latitude, v.longitude);
        });
        if (saved) {
            return {
                latitude: saved.latitude,
                longitude: saved.longitude,
                cityName: typeof saved.cityName === 'string' && saved.cityName ? saved.cityName.slice(0, 30) : '当前位置'
            };
        }
        return { latitude: D.DEFAULT_LOCATION.latitude, longitude: D.DEFAULT_LOCATION.longitude, cityName: D.DEFAULT_LOCATION.cityName };
    }

    function saveLocation(loc) {
        store.setJSON(LOCATION_KEY, loc);
    }

    function readCache() {
        var cache = store.getJSON(CACHE_KEY, null, function (v) {
            return utils.isPlainObject(v) && utils.isPlainObject(v.current) && typeof v.savedAt === 'number';
        });
        return cache;
    }

    function setText(id, text) {
        var node = document.getElementById(id);
        if (node) node.textContent = text;
    }

    function render(current, city, stale) {
        var condition = D.getWeatherCondition(current.weather_code);
        var temp = Math.round(Number(current.temperature_2m));
        var humidity = Math.round(Number(current.relative_humidity_2m));
        var windSpeed = Math.round(Number(current.wind_speed_10m));
        var windDir = D.getWindDirection(Number(current.wind_direction_10m));

        setText('weatherTemp', (Number.isFinite(temp) ? temp : '--') + '°');
        setText('weatherIcon', condition.icon);
        setText('weatherDesc', (city ? '📍 ' + city + ' | ' : '') + condition.desc + (stale ? ' · 离线' : ''));
        setText('weatherHumidity', (Number.isFinite(humidity) ? humidity : '--') + '%');
        setText('weatherWind', Number.isFinite(windSpeed) ? windDir + ' ' + windSpeed + ' km/h' : '--');
        setText('weatherXianxia', condition.xianxia);

        // 旧版精简面板
        setText('temperature', (Number.isFinite(temp) ? temp : '--') + '°C');
        setText('weather', condition.code);
    }

    function renderUnavailable() {
        setText('weatherTemp', '--°');
        setText('weatherIcon', '🔮');
        setText('weatherDesc', '天象暂不可用，可点击刷新重试');
        setText('weatherHumidity', '--%');
        setText('weatherWind', '--');
        setText('weatherXianxia', '天机不可泄露');
        setText('temperature', '--°C');
        setText('weather', '--');
    }

    function fetchWeather(lat, lon) {
        var params = new URLSearchParams({
            latitude: String(lat),
            longitude: String(lon),
            current: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m',
            wind_speed_unit: 'kmh',
            timezone: 'auto'
        });
        return QA.fetchJSON('https://api.open-meteo.com/v1/forecast?' + params.toString(), { timeout: 8000 });
    }

    function reverseGeocode(lat, lon) {
        var params = new URLSearchParams({
            format: 'jsonv2',
            lat: String(lat),
            lon: String(lon),
            zoom: '10',
            'accept-language': 'zh-CN'
        });
        return QA.fetchJSON('https://nominatim.openstreetmap.org/reverse?' + params.toString(), { timeout: 6000 }).then(function (data) {
            var a = (data && data.address) || {};
            return a.city || a.town || a.village || a.county || a.state || '当前位置';
        }).catch(function () { return '当前位置'; });
    }

    function refresh(force) {
        if (loading) return Promise.resolve();
        var cached = readCache();
        if (!force && cached && Date.now() - cached.savedAt < CACHE_TTL) {
            render(cached.current, location.cityName, false);
            return Promise.resolve();
        }
        loading = true;
        var refreshBtn = $('#weatherRefresh');
        if (refreshBtn) refreshBtn.disabled = true;

        return fetchWeather(location.latitude, location.longitude).then(function (data) {
            if (!data || !utils.isPlainObject(data.current)) throw new Error('bad payload');
            render(data.current, location.cityName, false);
            store.setJSON(CACHE_KEY, { savedAt: Date.now(), current: data.current, city: location.cityName });
        }).catch(function (err) {
            console.warn('[QA] 天气获取失败', err && err.message);
            if (cached) render(cached.current, location.cityName, true);
            else renderUnavailable();
        }).finally(function () {
            loading = false;
            if (refreshBtn) refreshBtn.disabled = false;
        });
    }

    function locate() {
        var btn = $('#weatherLocate');
        if (!navigator.geolocation) {
            QA.toast('当前浏览器不支持定位', 'warning');
            return;
        }
        if (btn) btn.disabled = true;
        setText('weatherDesc', '正在定位…');
        navigator.geolocation.getCurrentPosition(function (position) {
            var lat = position.coords.latitude;
            var lon = position.coords.longitude;
            if (!isValidCoords(lat, lon)) {
                if (btn) btn.disabled = false;
                QA.toast('定位结果无效', 'error');
                return;
            }
            setText('weatherDesc', '正在解析位置…');
            reverseGeocode(lat, lon).then(function (city) {
                location = { latitude: lat, longitude: lon, cityName: city };
                saveLocation(location);
                store.remove(CACHE_KEY);
                if (btn) btn.disabled = false;
                QA.toast('已定位到 ' + city);
                return refresh(true);
            });
        }, function (error) {
            if (btn) btn.disabled = false;
            var reason = error && error.code === 1 ? '未授权定位' : '定位失败';
            QA.toast(reason + '，继续显示 ' + location.cityName + ' 的天气', 'warning');
            return refresh(false);
        }, { timeout: 10000, maximumAge: 300000 });
    }

    QA.register('weather', function () {
        var locateBtn = $('#weatherLocate');
        var refreshBtn = $('#weatherRefresh');
        if (locateBtn) locateBtn.addEventListener('click', locate);
        if (refreshBtn) refreshBtn.addEventListener('click', function () { refresh(true); });

        var cached = readCache();
        if (cached) render(cached.current, location.cityName, false);
        else setText('weatherDesc', '正在获取天象…');
        refresh(false);

        window.setInterval(function () { refresh(true); }, REFRESH_INTERVAL);
    });
})(window, document);
