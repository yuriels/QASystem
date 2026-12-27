/* ==========================================================================
   量子飞升系统 · 静态数据与默认配置
   ========================================================================== */
(function (window) {
    'use strict';

    var QA = window.QA = window.QA || {};

    /* ---------------- 农历 ---------------- */

    var lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
        '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
        '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

    var lunarMonths = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];

    // Intl 输出的是「十一月 / 十二月」，统一为传统称呼
    var lunarMonthAlias = { '十一月': '冬月', '十二月': '腊月' };

    var zodiacAnimals = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

    /* ---------------- 境界（60 重） ---------------- */

    var realms = [
        // 下界修士
        { name: '凡人', major: '凡界', color: '#888888', desc: '普通人，尚未踏入修行之门', expRequired: 25 },
        { name: '练气前期', major: '炼气期', color: '#00F0FF', desc: '初窥修行门径，开始感应天地灵气', expRequired: 25 },
        { name: '练气中期', major: '炼气期', color: '#00F0FF', desc: '灵气在体内逐渐充盈，可施展简单法术', expRequired: 25 },
        { name: '练气后期', major: '炼气期', color: '#00F0FF', desc: '灵气凝实，可外放形成护体灵气', expRequired: 25 },
        { name: '练气巅峰', major: '炼气期', color: '#00F0FF', desc: '灵气充盈至极，开始尝试凝聚气旋', expRequired: 100 },
        { name: '筑基前期', major: '筑基期', color: '#00FF88', desc: '成功凝聚气旋，打下修行根基', expRequired: 100 },
        { name: '筑基中期', major: '筑基期', color: '#00FF88', desc: '气旋稳固，可驾驭法器飞行', expRequired: 100 },
        { name: '筑基后期', major: '筑基期', color: '#00FF88', desc: '气旋饱满，灵力运转自如', expRequired: 100 },
        { name: '筑基巅峰', major: '筑基期', color: '#00FF88', desc: '气旋达到极限，开始尝试凝聚金丹', expRequired: 125 },
        { name: '金丹前期', major: '金丹期', color: '#FFD700', desc: '成功凝聚金丹，灵力质变', expRequired: 125 },
        { name: '金丹中期', major: '金丹期', color: '#FFD700', desc: '金丹稳固，神识大增', expRequired: 125 },
        { name: '金丹后期', major: '金丹期', color: '#FFD700', desc: '金丹圆满，灵力如江河奔腾', expRequired: 125 },
        { name: '金丹巅峰', major: '金丹期', color: '#FFD700', desc: '金丹达到极限，开始尝试融合元神', expRequired: 200 },
        { name: '元婴前期', major: '元婴期', color: '#FF6B6B', desc: '金丹破碎，元神显现，凝聚成婴儿状', expRequired: 133 },
        { name: '元婴中期', major: '元婴期', color: '#FF6B6B', desc: '元婴稳固，可分化神识', expRequired: 133 },
        { name: '元婴后期', major: '元婴期', color: '#FF6B6B', desc: '元婴成长，可施展身外化身', expRequired: 133 },
        { name: '元婴巅峰', major: '元婴期', color: '#FF6B6B', desc: '元婴成熟，开始尝试与天地法则融合', expRequired: 233 },
        { name: '化神前期', major: '化神期', color: '#bc13fe', desc: '元神与天地法则初步融合，可借用天地之力', expRequired: 156 },
        { name: '化神中期', major: '化神期', color: '#bc13fe', desc: '领悟部分天地法则，可操控自然元素', expRequired: 156 },
        { name: '化神后期', major: '化神期', color: '#bc13fe', desc: '元神强大，可窥探天机', expRequired: 155 },
        { name: '化神巅峰', major: '化神期', color: '#bc13fe', desc: '元神达到极限，开始尝试与虚空融合', expRequired: 267 },
        { name: '练虚前期', major: '练虚期', color: '#9B59B6', desc: '元神可融入虚空，身化虚无', expRequired: 178 },
        { name: '练虚中期', major: '练虚期', color: '#9B59B6', desc: '可操控空间，短距离瞬移', expRequired: 178 },
        { name: '练虚后期', major: '练虚期', color: '#9B59B6', desc: '虚实转换自如，可创造小型独立空间', expRequired: 177 },
        { name: '练虚巅峰', major: '练虚期', color: '#9B59B6', desc: '虚空之力圆满，开始尝试与天地合一', expRequired: 267 },
        { name: '合体前期', major: '合体期', color: '#E74C3C', desc: '元神与肉身完美融合，肉身不朽', expRequired: 178 },
        { name: '合体中期', major: '合体期', color: '#E74C3C', desc: '可化身为天地元素，掌控一方天地', expRequired: 178 },
        { name: '合体后期', major: '合体期', color: '#E74C3C', desc: '可创造生命，点化山石草木为精怪', expRequired: 177 },
        { name: '合体巅峰', major: '合体期', color: '#E74C3C', desc: '肉身与元神达到极限，开始尝试超脱生死', expRequired: 300 },
        { name: '大乘前期', major: '大乘期', color: '#FF4500', desc: '初步领悟大道，可创造小型世界', expRequired: 200 },
        { name: '大乘中期', major: '大乘期', color: '#FF4500', desc: '大道初成，可制定规则，言出法随', expRequired: 200 },
        { name: '大乘后期', major: '大乘期', color: '#FF4500', desc: '接近仙道，可化身亿万', expRequired: 200 },
        { name: '大乘巅峰', major: '大乘期', color: '#FF4500', desc: '大道圆满，随时可引动天劫', expRequired: 67 },
        { name: '渡劫前期', major: '渡劫期', color: '#FF0000', desc: '引动天劫，接受天地考验', expRequired: 44 },
        { name: '渡劫中期', major: '渡劫期', color: '#FF0000', desc: '历劫不死，元神蜕变', expRequired: 45 },
        { name: '渡劫后期', major: '渡劫期', color: '#FF0000', desc: '肉身完全仙化', expRequired: 44 },
        { name: '渡劫巅峰', major: '渡劫期', color: '#FF0000', desc: '九死一生，准备飞升仙界', expRequired: 334 },
        // 仙界
        { name: '人仙前期', major: '人仙境', color: '#00FFFF', desc: '成功飞升，初入仙界', expRequired: 222 },
        { name: '人仙中期', major: '人仙境', color: '#00FFFF', desc: '适应仙界环境', expRequired: 222 },
        { name: '人仙后期', major: '人仙境', color: '#00FFFF', desc: '仙体稳固，可御使仙器', expRequired: 222 },
        { name: '人仙巅峰', major: '人仙境', color: '#00FFFF', desc: '仙体圆满', expRequired: 200 },
        { name: '真仙前期', major: '真仙境', color: '#00CED1', desc: '领悟仙道法则，可创造仙术', expRequired: 133 },
        { name: '真仙中期', major: '真仙境', color: '#00CED1', desc: '仙力浑厚，可开辟仙府', expRequired: 133 },
        { name: '真仙后期', major: '真仙境', color: '#00CED1', desc: '仙术大成，可影响一方仙域', expRequired: 134 },
        { name: '真仙巅峰', major: '真仙境', color: '#00CED1', desc: '接近玄仙境界', expRequired: 333 },
        { name: '玄仙前期', major: '玄仙境', color: '#8A2BE2', desc: '融合多种法则，可创造小型仙域', expRequired: 222 },
        { name: '玄仙中期', major: '玄仙境', color: '#8A2BE2', desc: '玄妙之术大成，可操控时间流速', expRequired: 222 },
        { name: '玄仙后期', major: '玄仙境', color: '#8A2BE2', desc: '可穿梭不同仙域', expRequired: 223 },
        { name: '玄仙巅峰', major: '玄仙境', color: '#8A2BE2', desc: '开始尝试凝聚金仙道果', expRequired: 133 },
        { name: '金仙前期', major: '金仙境', color: '#FFD700', desc: '道果初成，仙术不朽', expRequired: 89 },
        { name: '金仙中期', major: '金仙境', color: '#FFD700', desc: '道果稳固，可创造生命', expRequired: 89 },
        { name: '金仙后期', major: '金仙境', color: '#FFD700', desc: '金仙道果圆满', expRequired: 89 },
        { name: '金仙巅峰', major: '金仙境', color: '#FFD700', desc: '开始尝试超脱三界', expRequired: 333 },
        { name: '圣人前期', major: '圣人境', color: '#FF00FF', desc: '超脱三界，不在五行，可创造大千世界', expRequired: 222 },
        { name: '圣人中期', major: '圣人境', color: '#FF00FF', desc: '可制定世界规则', expRequired: 222 },
        { name: '圣人后期', major: '圣人境', color: '#FF00FF', desc: '圣人之道大成，可毁灭重生世界', expRequired: 223 },
        { name: '圣人巅峰', major: '圣人境', color: '#FF00FF', desc: '开始尝试掌控大道本源', expRequired: 1000 },
        { name: '道祖', major: '道祖境', color: '#FFFFFF', desc: '掌控大道本源，是为道之始祖', expRequired: 0 }
    ];

    /* ---------------- 主题 ---------------- */

    // 颜色实际定义在 assets/css/base.css 的 :root[data-theme="..."] 中
    var THEMES = ['cyber', 'matrix', 'neon', 'void', 'plasma'];
    var BG_EFFECTS = ['none', 'dust', 'bagua', 'leylines', 'ascension', 'nebula', 'wave'];
    var FONT_KEYS = ['default', 'harmony', 'song', 'kai', 'fangsong', 'custom'];

    /* ---------------- 壁纸（均为 CC0 公共领域素材，3840×2160） ---------------- */

    var WALLPAPERS = [
        {
            id: 'cloudsea',
            name: '云海仙山',
            en: 'CLOUD SEA',
            file: 'assets/images/backgrounds/cloudsea.jpg',
            thumb: 'assets/images/backgrounds/cloudsea-thumb.jpg',
            tone: 'cyber',
            position: 'center 45%'
        },
        {
            id: 'guilin',
            name: '山水夜境',
            en: 'GUILLIN NIGHT',
            file: 'assets/images/backgrounds/guilin.jpg',
            thumb: 'assets/images/backgrounds/guilin-thumb.jpg',
            tone: 'plasma',
            position: 'center 52%'
        },
        {
            id: 'neon',
            name: '赛博夜城',
            en: 'NEON CITY',
            file: 'assets/images/backgrounds/neon.jpg',
            thumb: 'assets/images/backgrounds/neon-thumb.jpg',
            tone: 'neon',
            position: 'center 50%'
        },
        {
            id: 'greatwall',
            name: '长城破晓',
            en: 'GREAT WALL',
            file: 'assets/images/backgrounds/greatwall.jpg',
            thumb: 'assets/images/backgrounds/greatwall-thumb.jpg',
            tone: 'matrix',
            position: 'center 50%'
        },
        {
            id: 'starfield',
            name: '璀璨星河',
            en: 'STARFIELD',
            file: 'assets/images/backgrounds/starfield.jpg',
            thumb: 'assets/images/backgrounds/starfield-thumb.jpg',
            tone: 'void',
            position: 'center 50%'
        },
        {
            id: 'peaks',
            name: '雪岭云峰',
            en: 'ALPINE PEAKS',
            file: 'assets/images/backgrounds/peaks.jpg',
            thumb: 'assets/images/backgrounds/peaks-thumb.jpg',
            tone: 'cyber',
            position: 'center 42%'
        }
    ];

    var WALLPAPER_IDS = WALLPAPERS.map(function (w) { return w.id; });

    function getWallpaper(id) {
        for (var i = 0; i < WALLPAPERS.length; i++) {
            if (WALLPAPERS[i].id === id) return WALLPAPERS[i];
        }
        return WALLPAPERS[0];
    }
    var TIME_FORMATS = ['24', '12'];
    var DATE_FORMATS = ['CN', 'EN'];

    /* ---------------- 面板映射 ---------------- */

    var LEFT_PANELS = {
        CPU: 'panel1',
        RAM: 'panel2',
        GPU: 'panel3',
        Battery: 'panel7',
        Storage: 'panel8',
        Temp: 'panel9',
        Process: 'panel10',
        Cultivation: 'panelCultivation'
    };

    var RIGHT_PANELS = {
        Network: 'panel4',
        Weather: 'panel5',
        Crypto: 'panel12',
        Calendar: 'panel13',
        Audio: 'panel14',
        Pomodoro: 'panel15',
        WeatherNew: 'panel16',
        Shortcuts: 'panel17',
        Wisdom: 'panel18',
        Power: 'panel19',
        Converter: 'panel20',
        IP: 'panel21',
        Focus: 'panel22',
        Uptime: 'panel23',
        Notes: 'panel24'
    };

    /* ---------------- 默认设置 ---------------- */

    var DEFAULT_SETTINGS = {
        layoutVersion: 2,
        timeFormat: '24',
        dateFormat: 'CN',
        theme: 'cyber',
        wallpaper: 'cloudsea',
        bgEffect: 'none',
        effectSpeed: 1,
        effectDensity: 2,
        fontFamily: 'default',
        // 观星台默认只展示四块核心面板，其余可在设置中按需开启
        leftPanels: {
            CPU: true, RAM: true, GPU: true, Battery: false,
            Storage: false, Temp: false, Process: false, Cultivation: true
        },
        rightPanels: {
            Network: false, Weather: false, Crypto: false, Calendar: false,
            Audio: true, Pomodoro: false, WeatherNew: true, Shortcuts: true,
            Wisdom: true, Power: false, Converter: false, IP: false,
            Focus: false, Uptime: false, Notes: false
        },
        settingsCollapsed: true,
        showCopyright: true,
        audioVisualizerEnabled: true
    };

    /* ---------------- 神行符 ---------------- */

    var SHORTCUT_ICONS = ['⚡', '📚', '🎬', '🐦', '🔥', '📧', '🎮', '💻', '🌐', '📺', '🎨', '📊', '🔧', '🚀', '💡', '⭐'];

    var DEFAULT_SHORTCUTS = [
        { id: 1, name: 'Github', url: 'https://github.com/', icon: '⚡' },
        { id: 2, name: 'Bilibili', url: 'https://www.bilibili.com/', icon: '📺' },
        { id: 3, name: 'Ai工具集', url: 'https://ai-bot.cn/', icon: '🤖' },
        { id: 4, name: 'Deepl', url: 'https://www.deepl.com/zh', icon: '🌐' },
        { id: 5, name: 'Pixabay', url: 'https://pixabay.com/zh/videos/', icon: '🎬' },
        { id: 6, name: '微信公众', url: 'https://mp.weixin.qq.com/', icon: '💬' }
    ];

    /* ---------------- 系统监控模拟 ---------------- */

    var processNames = ['spirit_daemon', 'quantum_bridge', 'neural_sync', 'ether_nav', 'core_guard', 'void_watcher'];

    var diskPresets = [
        { total: 256, used: 180 },
        { total: 512, used: 320 },
        { total: 1024, used: 650 },
        { total: 2048, used: 1200 }
    ];

    // 离线演示用的行情数据
    var cryptoData = [
        { name: 'BTC', price: 42150.00, change: 2.34 },
        { name: 'ETH', price: 2280.50, change: -1.20 },
        { name: 'SOL', price: 98.75, change: 5.67 },
        { name: 'ADA', price: 0.52, change: 0.89 },
        { name: 'DOT', price: 7.25, change: -2.15 },
        { name: 'AVAX', price: 35.80, change: 3.42 }
    ];

    var ascensionChars = ['道', '气', '仙', '丹', '元', '神', '虚', '空', '0', '1', '█', '▓'];

    /* ---------------- 天气 ---------------- */

    var DEFAULT_LOCATION = { latitude: 39.9042, longitude: 116.4074, cityName: '北京' };

    var WEATHER_CODES = {
        0: { code: 'CLEAR', icon: '☀️', desc: '晴', xianxia: '阳气充足' },
        1: { code: 'CLEAR', icon: '☀️', desc: '晴', xianxia: '阳光明媚' },
        2: { code: 'PARTIAL', icon: '⛅', desc: '多云', xianxia: '灵气氤氲' },
        3: { code: 'CLOUDY', icon: '☁️', desc: '阴', xianxia: '混沌迷障' },
        45: { code: 'FOG', icon: '🌫️', desc: '雾', xianxia: '迷雾重重' },
        48: { code: 'FOG', icon: '🌫️', desc: '雾', xianxia: '迷雾重重' },
        51: { code: 'DRIZZLE', icon: '🌧️', desc: '小雨', xianxia: '水灵气汇聚' },
        53: { code: 'DRIZZLE', icon: '🌧️', desc: '中雨', xianxia: '水灵气充盈' },
        55: { code: 'DRIZZLE', icon: '🌧️', desc: '大雨', xianxia: '暴雨前夕' },
        61: { code: 'RAIN', icon: '🌧️', desc: '雨', xianxia: '水灵气汇聚' },
        63: { code: 'RAIN', icon: '🌧️', desc: '中雨', xianxia: '水灵气充盈' },
        65: { code: 'HEAVY_RAIN', icon: '🌧️', desc: '大雨', xianxia: '暴雨降临' },
        71: { code: 'SNOW', icon: '❄️', desc: '雪', xianxia: '冰灵气凝结' },
        73: { code: 'SNOW', icon: '❄️', desc: '中雪', xianxia: '雪花飘飘' },
        75: { code: 'HEAVY_SNOW', icon: '❄️', desc: '大雪', xianxia: '大雪封山' },
        77: { code: 'SNOW', icon: '❄️', desc: '雪', xianxia: '冰灵气凝结' },
        80: { code: 'SHOWERS', icon: '🌧️', desc: '阵雨', xianxia: '灵气骤雨' },
        81: { code: 'SHOWERS', icon: '🌧️', desc: '阵雨', xianxia: '灵气骤雨' },
        82: { code: 'HEAVY_RAIN', icon: '⛈️', desc: '暴雨', xianxia: '暴雨降临' },
        85: { code: 'SNOW_SHOWERS', icon: '❄️', desc: '阵雪', xianxia: '雪花飘飘' },
        86: { code: 'HEAVY_SNOW', icon: '❄️', desc: '大雪', xianxia: '大雪封山' },
        95: { code: 'THUNDERSTORM', icon: '⛈️', desc: '雷', xianxia: '雷劫降至' },
        96: { code: 'THUNDERSTORM', icon: '⛈️', desc: '雷暴', xianxia: '雷劫降临' },
        99: { code: 'THUNDERSTORM', icon: '⛈️', desc: '雷暴', xianxia: '天雷滚滚' }
    };

    var WIND_DIRECTIONS = ['北风', '东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风'];

    function getWeatherCondition(code) {
        return WEATHER_CODES[code] || { code: 'UNKNOWN', icon: '☁️', desc: '未知', xianxia: '天机不可泄露' };
    }

    function getWindDirection(degree) {
        var index = Math.round((degree || 0) / 45) % 8;
        return WIND_DIRECTIONS[index];
    }

    var fallbackQuotes = [
        { text: '道可道，非常道', source: '老子' },
        { text: '上善若水', source: '老子' },
        { text: '千里之行，始于足下', source: '老子' },
        { text: '知人者智，自知者明', source: '老子' },
        { text: '万物并作，吾以观复', source: '老子' },
        { text: '致虚极，守静笃', source: '老子' }
    ];

    QA.data = {
        lunarDays: lunarDays,
        lunarMonths: lunarMonths,
        lunarMonthAlias: lunarMonthAlias,
        zodiacAnimals: zodiacAnimals,
        realms: realms,
        THEMES: THEMES,
        BG_EFFECTS: BG_EFFECTS,
        WALLPAPERS: WALLPAPERS,
        WALLPAPER_IDS: WALLPAPER_IDS,
        getWallpaper: getWallpaper,
        FONT_KEYS: FONT_KEYS,
        TIME_FORMATS: TIME_FORMATS,
        DATE_FORMATS: DATE_FORMATS,
        LEFT_PANELS: LEFT_PANELS,
        RIGHT_PANELS: RIGHT_PANELS,
        DEFAULT_SETTINGS: DEFAULT_SETTINGS,
        SHORTCUT_ICONS: SHORTCUT_ICONS,
        DEFAULT_SHORTCUTS: DEFAULT_SHORTCUTS,
        processNames: processNames,
        diskPresets: diskPresets,
        cryptoData: cryptoData,
        ascensionChars: ascensionChars,
        DEFAULT_LOCATION: DEFAULT_LOCATION,
        WEATHER_CODES: WEATHER_CODES,
        getWeatherCondition: getWeatherCondition,
        getWindDirection: getWindDirection,
        fallbackQuotes: fallbackQuotes
    };
})(window);
