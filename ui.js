class UI {
    constructor(game) {
        this.game = game;
        this.el = {};
        this.isHuaqiangMode = false;
        this.huaqiangChoiceType = null;
        this.hasCustomer = false;
        this.patienceTimer = null;
        this.patienceStart = 0;
        this.patienceDuration = 0;
        this.patienceRemaining = 0;
        this.pauseDepth = 0;
        this._orientationPaused = false;
        this._achievementQueue = [];
        this._isShowingAchievement = false;

        this.cacheElements();
        this.injectIcons();
        this.bindEvents();
        this.applySceneBackground();
        this.spawnFloatingDust();
        this.renderMelonStrip();
        this.setIdleState();
        this.checkContinueSave();
        this.renderMenuOverview();
        this.renderModeLocks();
        this.renderModeBackgrounds();
        this.spawnMenuParticles();
        this.rotateDailyTip();
        this.loadSettings();
        this.updateUI();
        this.updatePhaseHint();
        this.setupResponsiveScale();
        this.setupOrientationHandler();

        console.log('[郝哥瓜摊] UI v9 已加载');
    }

    setupResponsiveScale() {
        const wrapper = document.getElementById('game-wrapper');
        if (!wrapper) return;
        const baseW = 1280;
        const baseH = 720;
        const applyScale = () => {
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const isPortrait = vw < vh;
            // 竖屏时优先按宽度适配，确保内容完整可见
            // 横屏时按完整比例适配
            let scale;
            if (isPortrait && this._isMobile) {
                // 移动端竖屏：按宽度缩放，高度可能超出但游戏仍有提示转横屏
                scale = vw / baseW;
            } else {
                scale = Math.min(vw / baseW, vh / baseH);
            }
            // 最低缩放比例：竖屏时提高到0.4确保文字可读，横屏时0.35
            const minScale = (isPortrait && this._isMobile) ? 0.4 : 0.35;
            const safeScale = Math.max(minScale, Math.min(scale, 1));
            wrapper.style.width = baseW + 'px';
            wrapper.style.height = baseH + 'px';
            wrapper.style.transform = `translate(-50%, -50%) scale(${safeScale})`;
            document.documentElement.style.setProperty('--game-scale', safeScale);
            // 添加 game-scaled 类以启用字体补偿
            if (safeScale < 0.75) {
                wrapper.classList.add('game-scaled');
            } else {
                wrapper.classList.remove('game-scaled');
            }
        };
        applyScale();
        window.addEventListener('resize', applyScale);
        window.addEventListener('orientationchange', () => setTimeout(applyScale, 200));
    }

    _detectMobile() {
        const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const isSmallScreen = window.innerWidth <= 1024 || window.innerHeight <= 768;
        const ua = navigator.userAgent.toLowerCase();
        const isMobileUA = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini|mobile/i.test(ua);
        // iPadOS 13+ 不再报告为 iPad，需要额外判断
        const isIPadOS = hasTouch && /macintosh/.test(ua) && navigator.maxTouchPoints > 1;
        return (hasTouch && (isSmallScreen || isMobileUA)) || isIPadOS;
    }

    setupOrientationHandler() {
        this._isMobile = this._detectMobile();
        this._rotatePrompt = document.getElementById('rotate-prompt');
        if (!this._rotatePrompt) return;

        // 桌面端不需要处理
        if (!this._isMobile) return;

        // 已经是横屏，直接隐藏提示
        if (window.innerWidth > window.innerHeight) {
            this._rotatePrompt.classList.remove('show');
            return;
        }

        // 竖屏：显示横屏提示
        this._rotatePrompt.classList.add('show');

        // 监听设备旋转
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                if (window.innerWidth > window.innerHeight) {
                    this._rotatePrompt.classList.remove('show');
                    if (this._orientationPaused) this._handleRotateResume();
                } else {
                    this._rotatePrompt.classList.add('show');
                    if (this.game && this.game.isBusinessOpen && !this._orientationPaused) {
                        this.pushPause();
                        this._orientationPaused = true;
                    }
                }
            }, 300);
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > window.innerHeight && this._rotatePrompt.classList.contains('show')) {
                this._rotatePrompt.classList.remove('show');
                if (this._orientationPaused) this._handleRotateResume();
            }
        });
    }

    _checkOrientation() {
    }

    _handleRotateResume() {
        if (this._orientationPaused && this.pauseDepth > 0) {
            this.popPause();
            this._orientationPaused = false;
        }
    }

    cacheElements() {
        const ids = [
            'money', 'day', 'magnet', 'reputation', 'reputation-level',
            'customer-count', 'max-customers', 'progress-fill',
            'weather-name', 'weather-desc', 'time-name',
            'customer-actor', 'actor-body', 'actor-fallback', 'actor-img', 'actor-shadow', 'actor-mood',
            'actor-bubble', 'bubble-text', 'patience-bar', 'patience-fill',
            'scale-weight', 'scale-price', 'magnet-light',
            'plate-melon', 'order-content',
            'melon-strip',
            'particles-container', 'floating-dust',
            'dialogue-avatar', 'dialogue-speaker', 'dialogue-text', 'dialogue-options',
            'phase-hint', 'combo-display',
            'btn-start-sell', 'btn-use-magnet',

            'btn-menu', 'btn-continue', 'btn-inventory', 'btn-upgrade', 'btn-upgrade-hud', 'btn-tutorial', 'btn-reset-game',
            'btn-game-settings', 'btn-back-to-menu',
            'btn-continue-save', 'btn-menu-credits', 'btn-menu-about', 'btn-menu-achievements', 'btn-menu-codex',
            'btn-close-menu', 'btn-close-inventory', 'btn-close-upgrade', 'btn-close-settings', 'btn-restart', 'btn-summary-ok', 'btn-share-result',
            'game-over-modal', 'menu-modal', 'settings-modal', 'inventory-modal', 'day-summary-modal', 'upgrade-modal', 'restock-modal',
            'summary-day', 'summary-content', 'game-over-image', 'game-over-stats',
            'restock-content', 'restock-total',
            'btn-restock-all', 'btn-restock-confirm', 'btn-restock-skip',
            'inventory-items', 'upgrade-list', 'toast-container',
            'customer-queue-area', 'queue-avatars',
            'achievement-tracker', 'achievement-tracker-list', 'btn-achievement-expand', 'icon-achievement-expand',
            'chengguan-warning-bar', 'chengguan-timer-fill', 'chengguan-officer', 'chengguan-officer-body', 'btn-cover-stall',
            'menu-particles',
            'player-overview', 'overview-day', 'overview-money', 'overview-reputation', 'overview-quests',
            'footer-save-tag',
            'loading-screen', 'loading-mode-name', 'loading-mode-desc', 'loading-progress-bar', 'loading-tip-text',
            'game-news-ticker', 'news-ticker-track',
            'setting-bgm', 'setting-sfx', 'setting-floating-text',
            'chapter-intro-modal', 'chapter-intro-title', 'chapter-intro-subtitle', 'chapter-intro-content', 'chapter-intro-goals', 'btn-chapter-intro-ok',
            'guide-overlay', 'guide-hole', 'guide-bubble', 'guide-bubble-arrow', 'guide-bubble-icon', 'guide-bubble-title', 'guide-bubble-text', 'btn-guide-skip', 'btn-guide-next',
            'challenge-timer-badge', 'challenge-timer-value',
            'mode-intro-modal', 'mode-intro-panel', 'mode-intro-title', 'mode-intro-subtitle', 'mode-intro-rules', 'mode-intro-icon', 'mode-intro-footer-text', 'btn-mode-intro-ok',
            'challenge-goal-panel', 'challenge-goal-title', 'challenge-goal-desc',
            'cg-money-value', 'cg-money-bar', 'cg-rep-value', 'cg-rep-bar',
            'cg-current-day', 'cg-total-days',
            'game-over-title', 'game-over-text',
            'stall-sign',
            'melon-slots',
            'melon-slot-1', 'melon-slot-2', 'melon-slot-3', 'melon-slot-4', 'melon-slot-5', 'melon-slot-6', 'melon-slot-7',
            'scale-area', 'scale-screen',
            'pricing-modal', 'btn-pricing-close',
            'pricing-amount', 'pricing-suggested-value',
            'btn-keypad-0', 'btn-keypad-1', 'btn-keypad-2', 'btn-keypad-3', 'btn-keypad-4',
            'btn-keypad-5', 'btn-keypad-6', 'btn-keypad-7', 'btn-keypad-8', 'btn-keypad-9',
            'btn-keypad-dot', 'btn-keypad-delete', 'btn-keypad-clear', 'btn-pricing-confirm',
            'customer-demand-card', 'demand-melon-type', 'demand-weight-range', 'demand-budget', 'demand-price-row',
            'action-hint-bar', 'hint-text',
            'scale-suggested-price', 'suggested-price-value',
            'scale-drop-hint',
            'scale-plate',
            'achievement-popup', 'achievement-icon', 'achievement-title', 'achievement-desc', 'achievement-reward',
            'achievement-wall-modal', 'achievement-wall-content', 'achievement-wall-summary',
            'btn-close-achievement-wall', 'btn-close-achievement-wall-btn',
            'customer-codex-modal', 'codex-content', 'codex-summary',
            'btn-close-codex', 'btn-close-codex-btn',
            'share-modal', 'share-content',
            'btn-close-share', 'btn-close-share-btn'
        ];

        ids.forEach(id => {
            this.el[id] = document.getElementById(id);
        });
    }

    injectIcons() {
        if (typeof ICONS === 'undefined') return;

        const iconMap = {
            'icon-money': 'money',
            'icon-reputation': 'reputation',
            'icon-magnet': 'magnet',
            'icon-magnet-btn': 'magnet',
            'icon-day': 'day',
            'icon-menu': 'menu',
            'icon-start': 'start',
            'icon-honest': 'honest',

            'icon-close-menu': 'close',
            'icon-close-inventory': 'close',
            'icon-close-upgrade': 'close',
            'icon-close-settings': 'close',
            'icon-restart': 'restart',
            'icon-restart-menu': 'restart',
            'icon-tutorial': 'book',
            'icon-continue': 'arrowRight',
            'icon-inventory': 'inventory',
            'icon-upgrade': 'upgrade',
            'icon-upgrade-hud': 'upgrade',
            'icon-clock': 'clock',
            'icon-achievement-expand': 'arrowRight',
            'icon-game-settings': 'settings',
            'icon-back-menu': 'back'
        };

        for (const [id, key] of Object.entries(iconMap)) {
            const el = document.getElementById(id);
            if (el && ICONS[key]) {
                el.innerHTML = ICONS[key];
            }
        }
    }

    updateWeatherIcon() {
        const weather = WEATHER_TYPES[this.game.weather];
        const iconEl = document.getElementById('icon-weather');
        if (iconEl && weather && ICONS[weather.icon]) {
            iconEl.innerHTML = ICONS[weather.icon];
        }
    }

    applySceneBackground() {
        const bgUrl = this.getWeatherBackgroundUrl();
        const bgLayer = document.querySelector('.bg-image-layer');
        if (!bgUrl) {
            // 无图片URL时，显示纯色兜底背景
            if (bgLayer) bgLayer.classList.add('fallback');
            this.applyWeatherEffects();
            return;
        }
        document.documentElement.style.setProperty('--scene-bg-url', `url('${bgUrl}')`);
        if (!bgLayer) return;
        bgLayer.classList.remove('loaded', 'fallback');
        const img = new Image();
        img.src = bgUrl;
        img.onload = () => bgLayer.classList.add('loaded');
        img.onerror = () => bgLayer.classList.add('fallback');
        this.applyWeatherEffects();
    }

    getWeatherBackgroundUrl() {
        const weather = WEATHER_TYPES && WEATHER_TYPES[this.game.weather];
        const group = weather ? weather.bgGroup : 'sunny';
        switch (group) {
            case 'sunny': return typeof SCENE_BG_SUNNY !== 'undefined' ? SCENE_BG_SUNNY : SCENE_MAIN_BG;
            case 'cloudy': return typeof SCENE_BG_CLOUDY !== 'undefined' ? SCENE_BG_CLOUDY : SCENE_MAIN_BG;
            case 'rainy': return typeof SCENE_BG_RAINY !== 'undefined' ? SCENE_BG_RAINY : SCENE_MAIN_BG;
            case 'foggy': return typeof SCENE_BG_FOGGY !== 'undefined' ? SCENE_BG_FOGGY : SCENE_MAIN_BG;
            case 'sunset': return typeof SCENE_BG_SUNSET !== 'undefined' ? SCENE_BG_SUNSET : SCENE_MAIN_BG;
            default: return typeof SCENE_MAIN_BG !== 'undefined' ? SCENE_MAIN_BG : '';
        }
    }

    applyWeatherEffects() {
        const weather = WEATHER_TYPES && WEATHER_TYPES[this.game.weather];
        if (!weather) return;

        const overlay = document.getElementById('weather-overlay');
        if (overlay) {
            overlay.className = 'weather-overlay' + (weather.overlayClass ? ' ' + weather.overlayClass : '');
        }

        const actorBody = this.el['actor-body'];
        if (actorBody) {
            actorBody.style.filter = (weather.actorFilter && weather.actorFilter !== 'none') ? weather.actorFilter : '';
        }
    }

    preloadCustomerImages() {
        if (typeof CUSTOMERS === 'undefined') return;
        this.customerImageCache = {};
        this._imageLoadStatus = {};
        for (const key in CUSTOMERS) {
            const c = CUSTOMERS[key];
            if (c.imageUrl) {
                this._preloadSingleImage(key, c.imageUrl, 'full');
            }
            if (c.avatarUrl) {
                this._preloadSingleImage(key + '_avatar', c.avatarUrl, 'avatar');
            }
        }
    }

    _preloadSingleImage(cacheKey, url, type) {
        return new Promise((resolve) => {
            // 已缓存直接返回
            if (this.customerImageCache && this.customerImageCache[cacheKey]) {
                const cached = this.customerImageCache[cacheKey];
                if (typeof cached === 'string' && cached.startsWith('data:')) { resolve(true); return; }
                if (cached instanceof HTMLImageElement && cached.complete && cached.naturalWidth > 0) { resolve(true); return; }
            }
            const img = new Image();
            img.decoding = 'async';
            let done = false;
            const finish = (success) => {
                if (done) return;
                done = true;
                if (!this._imageLoadStatus) this._imageLoadStatus = {};
                this._imageLoadStatus[cacheKey] = success ? 'loaded' : 'failed';
                if (success) {
                    if (!this.customerImageCache) this.customerImageCache = {};
                    this.customerImageCache[cacheKey] = img;
                }
                resolve(success);
            };
            img.onload = () => finish(true);
            img.onerror = () => finish(false);
            img.src = url;
        });
    }

    isImageCached(customerKey, type = 'full') {
        if (!this.customerImageCache) return false;
        const cacheKey = type === 'avatar' ? customerKey + '_avatar' : customerKey;
        const cached = this.customerImageCache[cacheKey];
        if (!cached) return false;
        if (typeof cached === 'string' && cached.startsWith('data:')) return true;
        if (cached instanceof HTMLImageElement && cached.complete && cached.naturalWidth > 0) return true;
        return false;
    }

    _getCachedImageUrl(cacheKey) {
        if (!this.customerImageCache) return null;
        const cached = this.customerImageCache[cacheKey];
        if (!cached) return null;
        if (typeof cached === 'string' && cached.startsWith('data:')) return cached;
        if (cached instanceof HTMLImageElement && cached.complete && cached.naturalWidth > 0) return cached.src;
        return null;
    }

    // 骨架屏 loading 动画：不显示文字，避免出现"冬/李"这种难看的首字兜底
    _skeletonLoaderHTML(size = 'small', baseColor = '#555') {
        this._ensureSkeletonKeyframes();
        if (size === 'small') {
            return `
            <div style="width:100%;height:100%;position:relative;background:${baseColor};overflow:hidden;border-radius:50%;">
                <div style="position:absolute;inset:0;background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,0.18) 50%,transparent 100%);animation:__skSweep 1.2s linear infinite;background-size:200% 100%;"></div>
                <div style="position:absolute;top:50%;left:50%;width:28%;height:28%;margin:-14% 0 0 -14%;border:2px solid rgba(255,255,255,0.4);border-top-color:rgba(255,255,255,0.85);border-radius:50%;animation:__skSpin 0.9s linear infinite;"></div>
            </div>`;
        }
        return `
        <div style="width:100%;height:100%;position:relative;background:${baseColor};overflow:hidden;">
            <div style="position:absolute;inset:0;background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,0.12) 50%,transparent 100%);animation:__skSweep 1.4s linear infinite;background-size:200% 100%;"></div>
            <div style="position:absolute;top:12%;left:50%;width:22%;height:22%;margin-left:-11%;background:rgba(255,255,255,0.18);border-radius:50%;"></div>
            <div style="position:absolute;top:34%;left:28%;right:28%;bottom:4%;background:rgba(255,255,255,0.14);border-radius:18px 18px 8px 8px;"></div>
            <div style="position:absolute;top:50%;left:50%;width:10%;height:10%;margin:-5% 0 0 -5%;border:2px solid rgba(255,255,255,0.35);border-top-color:rgba(255,255,255,0.9);border-radius:50%;animation:__skSpin 0.85s linear infinite;"></div>
        </div>`;
    }

    _ensureSkeletonKeyframes() {
        if (window.__skInjected) return;
        window.__skInjected = true;
        const s = document.createElement('style');
        s.textContent = `@keyframes __skSweep{0%{background-position:200% 0}100%{background-position:-200% 0}}@keyframes __skSpin{to{transform:rotate(360deg)}}`;
        document.head.appendChild(s);
    }

    preloadDayCustomers(queue) {
        if (!queue || !Array.isArray(queue)) return;
        const uniqueTypes = [...new Set(queue)];
        uniqueTypes.forEach((type, index) => {
            const customer = CUSTOMERS[type];
            if (!customer) return;
            // 前3位顾客立即加载（头像和全身像并行），其余逐步延迟
            if (index < 3) {
                if (customer.avatarUrl) this._preloadSingleImage(type + '_avatar', customer.avatarUrl, 'avatar');
                if (customer.imageUrl) this._preloadSingleImage(type, customer.imageUrl, 'full');
            } else {
                const delay = (index - 2) * 150;
                setTimeout(() => {
                    if (customer.avatarUrl && !this.isImageCached(type + '_avatar', 'avatar')) {
                        this._preloadSingleImage(type + '_avatar', customer.avatarUrl, 'avatar');
                    }
                    if (customer.imageUrl && !this.isImageCached(type, 'full')) {
                        this._preloadSingleImage(type, customer.imageUrl, 'full');
                    }
                }, delay);
            }
        });
    }

    preloadNextCustomer(nextTypes) {
        const types = Array.isArray(nextTypes) ? nextTypes : [nextTypes];
        types.forEach(type => {
            if (!type || !CUSTOMERS[type]) return;
            const customer = CUSTOMERS[type];
            if (customer.imageUrl && !this.isImageCached(type, 'full')) {
                this._preloadSingleImage(type, customer.imageUrl, 'full');
            }
            if (customer.avatarUrl && !this.isImageCached(type + '_avatar', 'avatar')) {
                this._preloadSingleImage(type + '_avatar', customer.avatarUrl, 'avatar');
            }
        });
    }

    spawnFloatingDust() {
        const container = this.el['floating-dust'];
        if (!container) return;
        container.innerHTML = '';
        const count = 20;
        for (let i = 0; i < count; i++) {
            const dust = document.createElement('div');
            dust.className = 'dust-mote';
            dust.style.left = Math.random() * 100 + '%';
            dust.style.top = Math.random() * 100 + '%';
            dust.style.animationDelay = (-Math.random() * 18) + 's';
            dust.style.animationDuration = (14 + Math.random() * 12) + 's';
            const size = 3 + Math.random() * 5;
            dust.style.width = size + 'px';
            dust.style.height = size + 'px';
            dust.style.opacity = (0.25 + Math.random() * 0.45).toFixed(2);
            container.appendChild(dust);
        }
    }

    // ===== 特效方法 =====
    spawnParticles(x, y, count, colors) {
        const container = this.el['particles-container'];
        if (!container) return;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
            const dist = 40 + Math.random() * 80;
            p.style.left = x + 'px';
            p.style.top = y + 'px';
            p.style.background = colors[Math.floor(Math.random() * colors.length)];
            p.style.setProperty('--px', Math.cos(angle) * dist + 'px');
            p.style.setProperty('--py', Math.sin(angle) * dist - 30 + 'px');
            p.style.width = (4 + Math.random() * 8) + 'px';
            p.style.height = p.style.width;
            container.appendChild(p);
            setTimeout(() => p.remove(), 1500);
        }
    }

    showFloatText(text, x, y, type) {
        const el = document.createElement('div');
        el.className = `float-text ${type}`;
        el.textContent = text;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1500);
    }

    showMoneyChange(amount) {
        const badge = document.getElementById('hud-money');
        if (!badge) return;
        const rect = badge.getBoundingClientRect();
        this.showFloatText(
            (amount >= 0 ? '+' : '') + '¥' + Math.abs(amount).toFixed(0),
            rect.left + rect.width / 2 - 20,
            rect.top,
            amount >= 0 ? 'money' : 'negative'
        );
    }

    // ===== 金币飞天 + 资金滚动动画 =====
    animateCoinFly(fromEl, amount) {
        if (!fromEl || amount <= 0) return;
        const targetEl = document.getElementById('hud-money');
        if (!targetEl) return;

        const fromRect = fromEl.getBoundingClientRect();
        const toRect = targetEl.getBoundingClientRect();
        const baseStartX = fromRect.left + fromRect.width / 2;
        const baseStartY = fromRect.top + fromRect.height / 2;
        const baseEndX = toRect.left + toRect.width / 2;
        const baseEndY = toRect.top + toRect.height / 2;

        // 根据金额决定金币数量：¥10一个，至少3个，最多8个
        const count = Math.min(8, Math.max(3, Math.floor(amount / 10)));
        const isBig = amount >= 50;

        for (let i = 0; i < count; i++) {
            const delay = i * 75;
            const size = isBig ? (22 + Math.random() * 12) : (18 + Math.random() * 10);
            const halfSize = size / 2;
            const spreadStart = 20 + Math.random() * 30;
            const spreadEnd = 6 + Math.random() * 14;
            const angleStart = Math.random() * Math.PI * 2;
            const angleEnd = Math.random() * Math.PI * 2;
            const startX = baseStartX + Math.cos(angleStart) * spreadStart - halfSize;
            const startY = baseStartY + Math.sin(angleStart) * spreadStart - halfSize;
            const endX = baseEndX + Math.cos(angleEnd) * spreadEnd - halfSize;
            const endY = baseEndY + Math.sin(angleEnd) * spreadEnd - halfSize;
            const duration = 0.55 + Math.random() * 0.3;

            setTimeout(() => {
                const coin = document.createElement('div');
                coin.className = 'coin-fly';
                coin.style.left = startX + 'px';
                coin.style.top = startY + 'px';
                coin.style.width = size + 'px';
                coin.style.height = size + 'px';
                coin.innerHTML = `<div class="coin-fly-inner" style="width:${size}px;height:${size}px;font-size:${size*0.4}px;">¥</div>`;

                // 在金币飞行的CSS中添加轻微弹道弧度
                const midX = (startX + endX) / 2 + (Math.random() - 0.5) * 60;
                const midY = (startY + endY) / 2 - 40 - Math.random() * 30;

                coin.style.setProperty('--mid-x', midX + 'px');
                coin.style.setProperty('--mid-y', midY + 'px');
                document.body.appendChild(coin);

                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        coin.style.transition = `all ${duration}s cubic-bezier(0.22, 0.61, 0.36, 1)`;
                        coin.style.left = endX + 'px';
                        coin.style.top = endY + 'px';
                        coin.style.opacity = '0.9';
                    });
                });

                // 快到达时旋转缩小
                const shrinkTime = duration * 1000 * 0.65;
                setTimeout(() => {
                    coin.classList.add('leaving');
                    coin.style.transform = 'scale(0.5)';
                    coin.style.opacity = '0.5';
                }, shrinkTime);

                // 脉冲资金栏（只在第一个和最后一个金币时）
                if (i === 0 || i === count - 1) {
                    const pulseTime = duration * 1000 * 0.7;
                    setTimeout(() => {
                        const hudMoney = document.getElementById('hud-money');
                        if (hudMoney) {
                            hudMoney.classList.remove('hud-pulse');
                            void hudMoney.offsetWidth;
                            hudMoney.classList.add('hud-pulse');
                            setTimeout(() => hudMoney.classList.remove('hud-pulse'), 500);
                        }
                    }, pulseTime);
                }

                // 清理
                setTimeout(() => {
                    coin.remove();
                }, duration * 1000 + 100);
            }, delay);
        }
    }

    _moneyRollTarget = 0;
    _moneyRollCurrent = 0;
    _moneyRollRaf = null;

    animateMoneyRoll(newValue) {
        this._moneyRollTarget = newValue;
        if (!this._moneyRollRaf) {
            const displayed = parseFloat(this.el['money'].textContent.replace('¥', ''));
            this._moneyRollCurrent = isNaN(displayed) ? newValue : displayed;
            if (Math.abs(this._moneyRollTarget - this._moneyRollCurrent) > 0.5) {
                this._doMoneyRollStep();
            } else {
                this.el['money'].textContent = `¥${Math.round(newValue)}`;
            }
        }
    }

    _doMoneyRollStep() {
        const diff = this._moneyRollTarget - this._moneyRollCurrent;
        if (Math.abs(diff) < 0.5) {
            this._moneyRollCurrent = this._moneyRollTarget;
            this.el['money'].textContent = `¥${Math.round(this._moneyRollCurrent)}`;
            this._moneyRollRaf = null;
            return;
        }
        this._moneyRollCurrent += diff * 0.3;
        this.el['money'].textContent = `¥${Math.round(this._moneyRollCurrent)}`;
        this._moneyRollRaf = requestAnimationFrame(() => this._doMoneyRollStep());
    }

    showReputationChange(amount) {
        const badge = document.getElementById('hud-reputation');
        if (!badge) return;
        const rect = badge.getBoundingClientRect();
        this.showFloatText(
            (amount >= 0 ? '+' : '') + amount,
            rect.left + rect.width / 2 - 10,
            rect.top,
            amount >= 0 ? 'reputation' : 'negative'
        );
    }

    showHuaqiangWarning() {
        const warning = document.createElement('div');
        warning.className = 'huaqiang-warning';
        document.body.appendChild(warning);
        setTimeout(() => warning.remove(), 2000);
    }

    showSplitMelonEffect(onComplete) {
        const effect = document.getElementById('split-melon-effect');
        if (!effect) {
            if (onComplete) onComplete();
            return;
        }
        // 重新触发 CSS 动画：先隐藏再显示
        effect.style.display = 'none';
        // 强制重排
        void effect.offsetWidth;
        effect.style.display = 'flex';
        this.playSFX('cut');
        setTimeout(() => {
            effect.style.display = 'none';
            if (onComplete) onComplete();
        }, 1500);
    }

    shakeScreen() {
        document.body.classList.add('shake-screen');
        setTimeout(() => document.body.classList.remove('shake-screen'), 500);
    }

    // ===== 城管事件 UI =====
    showChengguanWarning(timeLeft, totalTime) {
        this.playSFX('warning');
        const bar = this.el['chengguan-warning-bar'];
        const fill = this.el['chengguan-timer-fill'];
        if (!bar || !fill) return;
        bar.style.display = 'flex';
        fill.style.width = '100%';
        fill.style.transition = 'none';
        fill.offsetHeight; // force reflow
        fill.style.transition = `width ${totalTime / 1000}s linear`;
        requestAnimationFrame(() => {
            fill.style.width = '0%';
        });

        this.clearChengguanWarningTimer();
        this._chengguanWarningStart = Date.now();
        this._chengguanWarningTotal = totalTime;

        const tick = () => {
            if (!this.game.chengguanEvent) return;
            const elapsed = Date.now() - this._chengguanWarningStart;
            const remain = Math.max(0, totalTime - elapsed);
            const pct = (remain / totalTime) * 100;
            fill.style.width = pct + '%';
            if (remain <= 0) {
                this.clearChengguanWarningTimer();
            } else {
                this._chengguanWarningTimer = requestAnimationFrame(tick);
            }
        };
        this._chengguanWarningTimer = requestAnimationFrame(tick);
    }

    clearChengguanWarningTimer() {
        if (this._chengguanWarningTimer) {
            cancelAnimationFrame(this._chengguanWarningTimer);
            this._chengguanWarningTimer = null;
        }
    }

    hideChengguanWarning() {
        const bar = this.el['chengguan-warning-bar'];
        if (bar) bar.style.display = 'none';
        this.clearChengguanWarningTimer();
    }

    showChengguanOfficer() {
        const officer = this.el['chengguan-officer'];
        const body = this.el['chengguan-officer-body'];
        if (!officer || !body) return;
        const fallbackSvg = SVG_AVATARS && SVG_AVATARS['chengguan'] ? SVG_AVATARS['chengguan'] : '';
        const imageUrl = typeof CHENGGUAN_IMAGE_URL !== 'undefined' ? CHENGGUAN_IMAGE_URL : '';

        if (imageUrl) {
            // 使用 AI 写实画像，与其他顾客统一画风
            body.innerHTML = `<img class="chengguan-officer-img" src="${imageUrl}" alt="城管" />`;
            const imgEl = body.querySelector('.chengguan-officer-img');
            if (imgEl) {
                let loaded = false;
                imgEl.addEventListener('load', () => { loaded = true; imgEl.classList.add('loaded'); });
                imgEl.addEventListener('error', () => {
                    // 图片加载失败，回退到SVG
                    body.innerHTML = fallbackSvg;
                });
                // 超时兜底：6秒后若图片未加载成功，回退到SVG
                setTimeout(() => {
                    if (!loaded && body.querySelector('.chengguan-officer-img')) {
                        body.innerHTML = fallbackSvg;
                    }
                }, 6000);
            }
        } else {
            body.innerHTML = fallbackSvg;
        }
        officer.style.display = 'flex';
        officer.classList.remove('hide');
        officer.classList.add('show');
    }

    hideChengguanOfficer() {
        const officer = this.el['chengguan-officer'];
        if (!officer) return;
        officer.classList.remove('show');
        officer.classList.add('hide');
        setTimeout(() => {
            officer.style.display = 'none';
            officer.classList.remove('hide');
        }, 700);
    }

    showCoverButton() {
        const btn = this.el['btn-cover-stall'];
        if (btn) btn.style.display = 'flex';
    }

    hideCoverButton() {
        const btn = this.el['btn-cover-stall'];
        if (btn) btn.style.display = 'none';
    }

    handleCoverStall() {
        if (!this.game.chengguanEvent) return;
        this.game.resolveChengguanEvent(true);
    }

    // ===== 顾客 Actor =====
    setActorIdle() {
        const actor = this.el['customer-actor'];
        actor.className = 'customer-actor idle';
        actor.classList.remove('at-stall');
        this.el['actor-img'].classList.remove('loaded');
        this.el['actor-img'].src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
        this.el['actor-fallback'].innerHTML = '';
        this.el['actor-fallback'].style.display = 'none';
        this.el['actor-body'].style.filter = '';
        this.el['actor-bubble'].style.display = 'none';
        this.el['patience-bar'].style.display = 'none';
        this.el['actor-mood'].classList.remove('show');
        this.hasCustomer = false;
    }

    // 强制确保顾客画像可见（DOM重排后恢复）
    _ensureActorVisible() {
        const actor = this.el['customer-actor'];
        if (!actor || actor.classList.contains('idle') || actor.classList.contains('walking-out')) return;
        actor.style.opacity = '1';
        actor.style.transform = 'translateX(0)';
        // 只在使用兜底时强制显示，图片加载完成后不需要
        const imgEl = this.el['actor-img'];
        const fallback = this.el['actor-fallback'];
        if (fallback && this.hasCustomer) {
            if (imgEl && imgEl.classList.contains('loaded')) {
                fallback.style.display = 'none';
                fallback.style.opacity = '0';
            } else {
                fallback.style.display = 'flex';
                fallback.style.opacity = '1';
            }
        }
    }

    async spawnCustomer() {
        const customer = this.game.nextCustomer();
        if (!customer) {
            this.game.phase = 'dayEnd';
            this.updateButtons();
            this.updatePhaseHint();
            this.renderQueuePreview();
            this.runWhenResumed(() => this.endDay(), 800);
            return;
        }

        this.hasCustomer = true;
        this.playSFX('customer');

        // 入场前先预加载下3位顾客图片（并行，不阻塞当前）
        const upcomingTypes = this.game._dayCustomerQueue
            ? this.game._dayCustomerQueue.slice(0, 3)
            : [];
        if (upcomingTypes.length > 0) {
            this.preloadNextCustomer(upcomingTypes);
        }

        const isFirstCustomer = (this.game.customersServed || 0) === 0;

        // 等待当前顾客全身图片加载：第1位无限等待，后续最多等3秒
        if (customer.imageUrl && !this.isImageCached(customer.id, 'full')) {
            const waitP = this._preloadSingleImage(customer.id, customer.imageUrl, 'full');
            const timeoutP = isFirstCustomer
                ? new Promise(() => { /* 第1位永不超时，必须等图片 */ })
                : new Promise(resolve => setTimeout(resolve, 3000));
            await Promise.race([waitP, timeoutP]);
        }
        // 同时确保头像也预加载好（对话会用到）
        if (customer.avatarUrl && !this.isImageCached(customer.id + '_avatar', 'avatar')) {
            const avWaitP = this._preloadSingleImage(customer.id + '_avatar', customer.avatarUrl, 'avatar');
            const avTimeoutMs = isFirstCustomer ? 8000 : 2500;
            await Promise.race([avWaitP, new Promise(resolve => setTimeout(resolve, avTimeoutMs))]);
        }

        const actor = this.el['customer-actor'];
        actor.classList.remove('idle', 'walking-out');
        actor.classList.add('walking-in');

        // 应用天气滤镜
        this.applyWeatherEffects();

        const fallback = this.el['actor-fallback'];
        const imgEl = this.el['actor-img'];

        // 兜底不再显示文字，改用骨架屏loading动画
        fallback.style.display = 'flex';
        fallback.style.opacity = '1';
        fallback.innerHTML = this._skeletonLoaderHTML('large', customer.fallbackColor || '#555');

        // 从缓存取已加载图片URL
        const cachedUrl = this._getCachedImageUrl(customer.id);

        if (cachedUrl) {
            fallback.style.display = 'none';
            fallback.style.opacity = '0';
            imgEl.classList.remove('loaded');
            imgEl.onload = null;
            imgEl.onerror = null;
            imgEl.src = cachedUrl;
            imgEl.classList.add('loaded');
        } else {
            imgEl.classList.remove('loaded');
            imgEl.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

            let loadFinished = false;
            const finishLoad = () => {
                if (loadFinished) return;
                loadFinished = true;
                imgEl.classList.add('loaded');
                fallback.style.display = 'none';
                fallback.style.opacity = '0';
            };
            const onError = () => {
                if (loadFinished) return;
                if (customer.avatarUrl && imgEl.src !== customer.avatarUrl) {
                    imgEl.src = customer.avatarUrl;
                    return;
                }
                loadFinished = true;
            };
            imgEl.onload = finishLoad;
            imgEl.onerror = onError;
            if (customer.imageUrl) {
                imgEl.src = customer.imageUrl;
            } else {
                onError();
            }
            // 容错轮询
            const startAt = Date.now();
            const pollTimer = setInterval(() => {
                if (loadFinished) { clearInterval(pollTimer); return; }
                if (imgEl.complete && imgEl.naturalWidth > 0) {
                    clearInterval(pollTimer);
                    finishLoad();
                    return;
                }
                if (Date.now() - startAt > 15000) {
                    clearInterval(pollTimer);
                    onError();
                }
            }, 200);
        }

        // 强哥模式
        if (customer.id === 'huaqiang') {
            this.isHuaqiangMode = true;
            this.showToast('强哥来了！小心应对！', 'warning');
            this.showHuaqiangWarning();
            actor.classList.add('huaqiang-mode');
        } else {
            this.isHuaqiangMode = false;
            actor.classList.remove('huaqiang-mode');
        }

        this.setDialogueAvatar(customer);

        // 走到摊位前 - 图片已加载完成，无需额外等待
        this.runWhenResumed(() => {
            actor.classList.remove('walking-in');
            actor.classList.add('at-stall');
            actor.style.opacity = '1';
            actor.style.transform = 'translateX(0)';
            this.game.customerArrived();
            this.onCustomerArrived();
        }, 1000);
    }

    onCustomerArrived() {
        this.clearPatienceTimer();
        if (this.isHuaqiangMode) {
            this.startHuaqiangDialog();
        } else {
            this.showCustomerOrder();
            this.startPatienceTimer();
        }
        this.updateButtons();
        this.updatePhaseHint();
        this.renderQueuePreview();
    }

    showCustomerOrder() {
        const customer = this.game.currentCustomer;
        if (!customer) return;

        const greet = getCustomerDialog(customer, 'greet');
        const melonName = WATERMELONS[this.game.customerChoice].name;
        const special = this.game.getSpecialEventInfo();

        this.setDialogue(customer.name, `${greet} 我要${melonName}。`);
        this.el['dialogue-options'].innerHTML = '';

        let orderHtml = `<span>顾客想要：</span><strong>${melonName}</strong>`;
        if (special) {
            orderHtml += `<span class="order-tag ${special.id}">${special.name}</span>`;
        }
        this.el['order-content'].innerHTML = orderHtml;
    }

    showActorBubble(text) {
        const bubble = this.el['actor-bubble'];
        const bubbleText = this.el['bubble-text'];
        bubbleText.textContent = text;
        bubble.style.display = 'flex';
        bubble.classList.remove('pop');
        void bubble.offsetWidth;
        bubble.classList.add('pop');
    }

    hideActorBubble() {
        this.el['actor-bubble'].style.display = 'none';
    }

    // ===== 耐心计时器 =====
    startPatienceTimer() {
        if (!this.game.currentCustomer) return;
        const weather = WEATHER_TYPES && WEATHER_TYPES[this.game.weather];
        const patienceMod = weather ? (weather.patienceMod || 1) : 1;
        // 新手保护：前2天耐心延长到30秒
        const newbieBonus = this.game.day <= 2 ? 1.5 : 1;
        let duration = GAME_CONFIG.patienceSeconds * 1000 * patienceMod * newbieBonus;
        if (this.game.specialEvent === 'hurry') duration *= 0.6;
        if (this.game.currentCustomer.difficulty === 'hard') duration *= 0.85;

        this.patienceDuration = duration;
        this.patienceStart = Date.now();
        this.patienceRemaining = 0;
        this.el['patience-bar'].style.display = 'block';

        const tick = () => {
            const elapsed = Date.now() - this.patienceStart;
            const remain = Math.max(0, duration - elapsed);
            const pct = (remain / duration) * 100;
            this.el['patience-fill'].style.width = pct + '%';

            this.el['patience-fill'].classList.remove('warning', 'danger');
            if (pct < 30) {
                this.el['patience-fill'].classList.add('danger');
            } else if (pct < 60) {
                this.el['patience-fill'].classList.add('warning');
            }

            if (remain <= 0) {
                this.clearPatienceTimer();
                this.handlePatienceTimeout();
            } else {
                this.patienceTimer = requestAnimationFrame(tick);
            }
        };
        this.patienceTimer = requestAnimationFrame(tick);
    }

    clearPatienceTimer() {
        if (this.patienceTimer) {
            cancelAnimationFrame(this.patienceTimer);
            this.patienceTimer = null;
        }
        this.patienceRemaining = 0;
        this.el['patience-bar'].style.display = 'none';
        this.el['patience-fill'].style.width = '100%';
        this.el['patience-fill'].classList.remove('danger', 'warning');
    }

    handlePatienceTimeout() {
        this.game.customerLeaveByPatience();
        this.setCustomerMood('angry');
        this.setDialogue(this.game.currentCustomer?.name || '顾客', '等这么久，不买了！');
        this.showToast('顾客等得不耐烦走了', 'error');
        this.updateUI();
        this.runWhenResumed(() => this.customerLeave(), 1400);
    }

    // ===== 库存条 =====
    renderMelonStrip() {
        const container = this.el['melon-strip'];
        if (!container) return;
        container.innerHTML = '';

        for (const key in WATERMELONS) {
            const melon = WATERMELONS[key];
            const count = this.game.inventory[key] || 0;

            const div = document.createElement('div');
            div.className = 'melon-strip-item' + (count <= 0 ? ' empty' : '');
            div.dataset.type = key;
            div.innerHTML = `
                <div class="melon-sprite ${key === '8424' ? 'e8424' : key}"></div>
                <div class="melon-strip-info">
                    <div class="melon-strip-name">${melon.name}</div>
                    <div class="melon-strip-count" id="strip-count-${key}">${count}</div>
                </div>
                ${this.renderTrendBadge(key)}
            `;
            div.addEventListener('click', () => this.showInventory());
            container.appendChild(div);
        }
    }

    renderTrendBadge(type) {
        const trend = this.game.getMarketTrend(type);
        if (trend === 0) return '';
        const isUp = trend > 0;
        const pct = Math.round(Math.abs(trend) * 100);
        const color = isUp ? '#69F0AE' : '#FF5252';
        const arrow = isUp ? '▲' : '▼';
        return `<div class="trend-badge" style="color:${color};font-size:10px;font-weight:bold;text-shadow:0 1px 3px rgba(0,0,0,0.5)">${arrow}${pct}%</div>`;
    }

    updateMelonStrip() {
        for (const key in WATERMELONS) {
            const countEl = document.getElementById(`strip-count-${key}`);
            if (countEl) {
                const count = this.game.inventory[key] || 0;
                countEl.textContent = count;
                const item = countEl.closest('.melon-strip-item');
                if (item) {
                    item.classList.toggle('empty', count <= 0);
                }
            }
        }
    }

    // ===== 瓜架面板 =====
    renderMelonShelves() {
        const slots = this.el['melon-slots'];
        if (!slots) return;

        const unlockedMelons = this.game.getUnlockedMelons();
        const slotMap = {};
        for (const key in WATERMELONS) {
            const melon = WATERMELONS[key];
            if (melon.slotIndex !== undefined && melon.slotIndex >= 0) {
                slotMap[melon.slotIndex] = key;
            }
        }

        for (let i = 1; i <= 7; i++) {
            const slotEl = this.el[`melon-slot-${i}`];
            if (!slotEl) continue;

            const slotIndex = i - 1;
            const melonId = slotMap[slotIndex];
            const isUnlocked = melonId && unlockedMelons.includes(melonId);
            const melon = melonId ? WATERMELONS[melonId] : null;
            const count = melonId ? (this.game.inventory[melonId] || 0) : 0;

            if (isUnlocked && melon) {
                slotEl.classList.remove('locked');
                slotEl.classList.toggle('empty', count <= 0);
                slotEl.innerHTML = `
                    <div class="melon-slot-icon" style="background: ${melon.color}; box-shadow: inset 0 -8px 12px ${melon.stripeColor};">
                        <div class="melon-stripe" style="background: ${melon.stripeColor};"></div>
                        <div class="melon-stripe" style="background: ${melon.stripeColor}; left: 30%;"></div>
                        <div class="melon-stripe" style="background: ${melon.stripeColor}; left: 60%;"></div>
                    </div>
                    <div class="melon-slot-name">${melon.name}</div>
                    <div class="melon-slot-stock">库存: ${count}</div>
                    <div class="melon-slot-price">¥${melon.pricePerJin}/斤</div>
                `;
                slotEl.onclick = () => this.handleSelectMelon(melonId);
            } else {
                slotEl.classList.add('locked');
                slotEl.classList.remove('empty');
                slotEl.innerHTML = `
                    <div class="melon-slot-lock">🔒</div>
                    <div class="melon-slot-name">未解锁</div>
                `;
                slotEl.onclick = null;
            }
        }
    }

    handleSelectMelon(melonId) {
        const phase = this.game.phase;
        if (phase !== 'customerOrder' && phase !== 'selectingMelon') {
            this.showToast('现在不能选瓜', 'warning');
            return;
        }

        const result = this.game.pickMelonFromShelf(melonId);
        if (!result.success) {
            this.showToast(result.message, 'error');
            return;
        }

        this.playSFX('click');
        this.animateMelonFlyToScale(melonId);
        this.updateScaleDisplay();
        this.updateUI();
        this.updateButtons();
        // 确保画像在DOM操作后仍然可见
        this._ensureActorVisible();
        // 动画完成后再次确保可见
        setTimeout(() => this._ensureActorVisible(), 600);
    }

    animateMelonFlyToScale(melonId) {
        const scalePlate = document.querySelector('.scale-plate') || this.el['plate-melon']?.parentElement;
        if (!scalePlate) return;

        const melon = WATERMELONS[melonId];
        if (!melon) return;

        const flyingMelon = document.createElement('div');
        flyingMelon.className = 'flying-melon';
        flyingMelon.style.cssText = `
            position: fixed;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: ${melon.color};
            box-shadow: inset 0 -8px 12px ${melon.stripeColor};
            z-index: 9999;
            pointer-events: none;
            transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        `;

        const slotIndex = melon.slotIndex;
        const slotEl = slotIndex !== undefined ? this.el[`melon-slot-${slotIndex + 1}`] : null;
        const startRect = slotEl ? slotEl.getBoundingClientRect() : { left: 100, top: 300, width: 80, height: 80 };
        const endRect = scalePlate.getBoundingClientRect();

        flyingMelon.style.left = (startRect.left + startRect.width / 2 - 25) + 'px';
        flyingMelon.style.top = (startRect.top + startRect.height / 2 - 25) + 'px';

        document.body.appendChild(flyingMelon);

        requestAnimationFrame(() => {
            flyingMelon.style.left = (endRect.left + endRect.width / 2 - 25) + 'px';
            flyingMelon.style.top = (endRect.top + endRect.height / 2 - 25) + 'px';
            flyingMelon.style.transform = 'scale(0.8) rotate(360deg)';
        });

        setTimeout(() => {
            flyingMelon.remove();
            const plateMelon = this.el['plate-melon'];
            if (plateMelon) {
                plateMelon.style.display = 'block';
                plateMelon.className = 'plate-melon';
                if (melonId === 'raw') {
                    plateMelon.classList.add('raw');
                } else if (melonId === '8424') {
                    plateMelon.classList.add('e8424');
                } else {
                    plateMelon.classList.add(melonId);
                }
            }
        }, 500);
    }

    // 瓜架现在固定在底部操作区，无需切换
    toggleShelves() {
        // 无操作 - 瓜架已固定在底部
    }

    // ===== 报价模态框 =====
    showPricingModal() {
        const modal = this.el['pricing-modal'];
        if (!modal) return;
        modal.style.display = 'flex';
        this._currentPrice = '';
        this._updatePricingDisplay();
        // 同步建议价到报价弹窗
        const scaleSuggested = this.el['suggested-price-value'];
        const modalSuggested = this.el['pricing-suggested-value'];
        if (modalSuggested && scaleSuggested) {
            modalSuggested.textContent = scaleSuggested.textContent;
        }
        this.playSFX('click');
    }

    hidePricingModal() {
        const modal = this.el['pricing-modal'];
        if (!modal) return;
        modal.style.display = 'none';
    }

    // ===== 报价面板 =====
    initKeypad() {
        this._currentPrice = '';

        for (let i = 0; i <= 9; i++) {
            const btn = this.el[`btn-keypad-${i}`];
            if (btn) {
                btn.addEventListener('click', () => {
                    this.playSFX('click');
                    this._handleKeypadInput(i.toString());
                });
            }
        }

        const dotBtn = this.el['btn-keypad-dot'];
        if (dotBtn) {
            dotBtn.addEventListener('click', () => {
                this.playSFX('click');
                this._handleKeypadInput('.');
            });
        }

        const deleteBtn = this.el['btn-keypad-delete'];
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                this.playSFX('click');
                this._handleKeypadDelete();
            });
        }

        const clearBtn = this.el['btn-keypad-clear'];
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.playSFX('click');
                this._handleKeypadClear();
            });
        }

        const confirmBtn = this.el['btn-pricing-confirm'];
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                this.playSFX('click');
                this.handlePricingConfirm();
            });
        }
    }

    _handleKeypadInput(char) {
        if (this.game.phase !== 'weighingMelon' && this.game.phase !== 'pricing') return;

        if (char === '.') {
            if (this._currentPrice.includes('.')) return;
            if (this._currentPrice === '') {
                this._currentPrice = '0.';
            } else {
                this._currentPrice += '.';
            }
        } else {
            if (this._currentPrice === '0') {
                this._currentPrice = char;
            } else {
                this._currentPrice += char;
            }
        }

        const parts = this._currentPrice.split('.');
        if (parts[0].length > 3) {
            parts[0] = parts[0].slice(0, 3);
        }
        if (parts[1] && parts[1].length > 2) {
            parts[1] = parts[1].slice(0, 2);
        }
        this._currentPrice = parts.join('.');

        const numPrice = parseFloat(this._currentPrice);
        if (numPrice > 999) {
            this._currentPrice = '999';
        }

        this._updatePricingDisplay();
    }

    _handleKeypadDelete() {
        if (this._currentPrice.length > 0) {
            this._currentPrice = this._currentPrice.slice(0, -1);
        }
        this._updatePricingDisplay();
    }

    _handleKeypadClear() {
        this._currentPrice = '';
        this._updatePricingDisplay();
    }

    _updatePricingDisplay() {
        const amountEl = this.el['pricing-amount'];
        if (amountEl) {
            amountEl.textContent = this._currentPrice ? `¥${this._currentPrice}` : '¥0';
        }
    }

    handlePricingConfirm() {
        const phase = this.game.phase;
        if (phase !== 'weighingMelon' && phase !== 'pricing') {
            this.showToast('现在不能报价', 'warning');
            return;
        }

        const price = parseFloat(this._currentPrice);
        if (isNaN(price) || price <= 0) {
            this.showToast('请输入有效的价格', 'error');
            return;
        }

        const submitResult = this.game.submitPlayerPrice(price);
        if (!submitResult.success) {
            this.showToast(submitResult.message, 'error');
            return;
        }

        const judgeResult = this.game.judgeCustomerAcceptance();
        this._showCustomerReaction(judgeResult);
        this.hidePricingModal();
        this.updateUI();
        this.updateButtons();
    }

    _showCustomerReaction(result) {
        const customer = this.game.currentCustomer;
        if (!customer) return;

        if (result.accept) {
            // 大额交易(>=50元)或连击时用加强版音效
            if (this.game.playerPrice >= 50 || this.game.combo >= 2) {
                this.playSFX('coinBig');
            } else {
                this.playSFX('coin');
            }
            this.setCustomerMood('happy');
            const satisfiedText = getCustomerDialog(customer, 'satisfied');
            this.setDialogue(customer.name, satisfiedText || '这个价格可以，成交！');
            this.showToast('交易成功！', 'success');
        } else {
            this.playSFX('error');
            this.setCustomerMood('angry');
            if (result.foundRaw) {
                const foundRawText = getCustomerDialog(customer, 'foundRaw');
                this.setDialogue(customer.name, foundRawText || '这瓜怎么是生的？');
                this.showToast('顾客发现了生瓜！', 'error');
            } else if (result.foundMagnet) {
                const foundMagnetText = getCustomerDialog(customer, 'foundMagnet');
                this.setDialogue(customer.name, foundMagnetText || '你这秤有问题吧？');
                this.showToast('顾客发现秤有问题！', 'error');
            } else if (result.isInspector) {
                this.setDialogue(customer.name, '我是市场监管的，你这瓜有问题！');
                this.showToast('被市场监管人员发现！', 'error');
            } else if (result.wrongType) {
                this.setDialogue(customer.name, '这不是我要的瓜啊！');
                this.showToast('顾客要的是另一种瓜', 'warning');
            } else {
                this.setDialogue(customer.name, '价格太贵了，便宜点呗！');
                this.showToast('顾客觉得价格高了', 'warning');
            }
        }

        this.runWhenResumed(() => {
            this._completePricingTransaction(result);
        }, 1500);
    }

    _completePricingTransaction(result) {
        // 核心：通知 game 完成交易，更新资金/库存/顾客计数/声誉等
        const wasAccepted = result.accept;
        const priceAmount = this.game.playerPrice; // 在重置前保存报价金额
        const moneyBefore = this.game.money;
        this.game.completePricedTransaction(result);
        const moneyAfter = this.game.money;
        this.el['plate-melon'].style.display = 'none';
        this._currentPrice = '';
        this._updatePricingDisplay();
        this.updateScaleDisplay();
        this.updateUI();
        this.updateButtons();
        // 交易成功时金币飞行动画
        if (wasAccepted && priceAmount > 0) {
            this.animateCoinFly(this.el['scale-plate'], priceAmount);
        }
        this.customerLeave();
    }

    togglePricingPanel() {
        // 兼容旧调用 - 现在使用模态框
        const modal = this.el['pricing-modal'];
        if (!modal) return;
        if (modal.style.display === 'none' || !modal.style.display) {
            this.showPricingModal();
        } else {
            this.hidePricingModal();
        }
    }

    // ===== 顾客需求显示 =====
    updateCustomerDemand() {
        const demandCard = this.el['customer-demand-card'];
        if (!demandCard) return;

        const demand = this.game.customerDemand;
        if (!demand || !this.game.currentCustomer) {
            demandCard.style.display = 'none';
            return;
        }

        demandCard.style.display = 'block';

        const melonTypeEl = this.el['demand-melon-type'];
        if (melonTypeEl && demand.melonType) {
            const melon = WATERMELONS[demand.melonType];
            melonTypeEl.textContent = melon ? melon.name : demand.melonType;
        }

        const budgetEl = this.el['demand-budget'];
        const priceRow = this.el['demand-price-row'];
        if (this.game.currentCustomer.showBudget && demand.budget) {
            if (priceRow) priceRow.style.display = 'flex';
            if (budgetEl) budgetEl.textContent = `¥${demand.budget}`;
        } else {
            if (priceRow) priceRow.style.display = 'none';
        }
    }

    // ===== 操作提示 =====
    updateActionHint(text) {
        const hintText = this.el['hint-text'];
        if (!hintText) return;

        if (text) {
            hintText.textContent = text;
            return;
        }

        const phase = this.game.phase;
        const hints = {
            'idle': '等待顾客光临',
            'customerIncoming': '等待顾客光临',
            'customerOrder': '请从瓜架选择西瓜',
            'selectingMelon': '点击底部瓜架上的西瓜',
            'weighingMelon': '点击秤显示屏输入报价',
            'pricing': '点击秤显示屏输入报价',
            'customerJudging': '顾客正在考虑...'
        };
        hintText.textContent = hints[phase] || '';
    }

    // ===== 秤的显示 =====
    updateScaleDisplay() {
        const weightEl = this.el['scale-weight'];
        const priceEl = this.el['scale-price'];
        const suggestedEl = this.el['suggested-price-value'];
        const dropHint = this.el['scale-drop-hint'];

        const hasMelon = this.game.selectedMelonType && this.game.selectedMelonWeight > 0;

        if (hasMelon) {
            const rawWeight = this.game.selectedMelonWeight;
            const displayWeight = this.game.magnetActive ? rawWeight * 1.3 : rawWeight;
            const suggestedPrice = this.game.calculateSuggestedPrice(
                this.game.selectedMelonType,
                rawWeight
            );

            if (weightEl) weightEl.textContent = displayWeight.toFixed(2);
            if (priceEl) priceEl.textContent = `¥${suggestedPrice.toFixed(2)}`;
            if (suggestedEl) suggestedEl.textContent = `¥${suggestedPrice.toFixed(2)}`;
            if (dropHint) dropHint.style.display = 'none';
        } else {
            if (weightEl) weightEl.textContent = '0.00';
            if (priceEl) priceEl.textContent = '¥0.00';
            if (suggestedEl) suggestedEl.textContent = '¥0.00';
            if (dropHint) dropHint.style.display = 'flex';
        }
    }

    // ===== 称重与交易 =====
    placeMelonOnScale(melonType) {
        const plateMelon = this.el['plate-melon'];
        plateMelon.className = 'plate-melon';
        if (melonType === 'raw') {
            plateMelon.classList.add('raw');
        }
        plateMelon.style.display = 'block';

        const weight = this.game.generateWeight();
        const priceInfo = this.game.calculatePrice();
        this.animateWeightDisplay(weight, priceInfo);

        const customer = this.game.currentCustomer;
        const melonName = WATERMELONS[melonType].name;
        if (customer) {
            const confirmText = getCustomerDialog(customer, 'confirm');
            this.setDialogue(customer.name, confirmText || `就这个，称一下吧。当前 ${melonName}。`);
        }
        this.el['dialogue-options'].innerHTML = '';
        this.el['order-content'].innerHTML = `<span>已选：</span><strong>${melonName}</strong>`;

        this.updateButtons();
        this.updatePhaseHint();

        // 清除旧定时器，1.5秒后自动确认交易
        if (this._autoConfirmTimer) clearTimeout(this._autoConfirmTimer);
        this._autoConfirmTimer = setTimeout(() => {
            if (this.game.phase === 'weighing' || this.game.phase === 'weighingMelon') {
                this.confirmTransaction();
            }
        }, 1500);
    }

    animateWeightDisplay(weight, priceInfo) {
        const targetWeight = priceInfo && priceInfo.weight !== undefined ? priceInfo.weight : weight;
        const targetPrice = priceInfo && priceInfo.price !== undefined ? priceInfo.price : (priceInfo || 0);

        const animDuration = 600;
        const startTime = performance.now();

        const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / animDuration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            const currentWeight = targetWeight * eased;
            this.el['scale-weight'].textContent = currentWeight.toFixed(2);

            const currentPrice = targetPrice * eased;
            this.el['scale-price'].textContent = `¥${currentPrice.toFixed(0)}`;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.el['scale-weight'].textContent = targetWeight.toFixed(2);
                this.el['scale-price'].textContent = `¥${targetPrice.toFixed(0)}`;
            }
        };

        requestAnimationFrame(animate);
    }

    handleMagnet() {
        if (this.game.phase !== 'weighing' && this.game.phase !== 'weighingMelon') return;

        const result = this.game.useMagnet();
        if (result.success) {
            this.playSFX('magnet');
            this.el['magnet-light'].classList.add('active');
            this.el['btn-use-magnet'].classList.add('active');
            this.el['btn-use-magnet'].disabled = true;

            // 根据当前阶段更新秤显示
            if (this.game.phase === 'weighingMelon') {
                this.updateScaleDisplay();
            } else {
                const priceInfo = this.game.calculatePrice();
                this.animateWeightDisplay(this.game.currentWeight, priceInfo);
            }
            this.showToast('吸铁石生效！重量増30%，价格额外加价15%！', 'success');

            const scaleRect = this.el['magnet-light']?.getBoundingClientRect();
            if (scaleRect) {
                this.spawnParticles(
                    scaleRect.left + scaleRect.width / 2,
                    scaleRect.top + scaleRect.height / 2,
                    12,
                    ['#FF5252', '#FF4500', '#FFB74D']
                );
            }
        } else {
            this.showToast(result.message, 'error');
        }
        this.updateUI();
    }

    confirmTransaction() {
        if (this.game.phase !== 'weighing') return;

        // 计算剩余耐心比例，用于快速服务小费
        let patiencePct = 1;
        if (this.patienceDuration > 0 && this.patienceStart > 0) {
            const elapsed = Date.now() - this.patienceStart;
            patiencePct = Math.max(0, Math.min(1, (this.patienceDuration - elapsed) / this.patienceDuration));
        }

        this.clearPatienceTimer();
        const oldMoney = this.game.money;
        const oldRep = this.game.reputation;

        const checkResult = this.game.checkTransaction();
        const transactionResult = this.game.completeTransaction(checkResult);

        // 成功交易追加快速服务小费
        if (transactionResult.success) {
            const tip = this.game.applyQuickServeTip(patiencePct);
            if (tip > 0) {
                transactionResult.tip = tip;
            }
        }

        if (transactionResult.isGameOver) {
            this.showGameOver();
            return;
        }

        // 隐藏秤上的瓜
        this.el['plate-melon'].style.display = 'none';
        this.el['magnet-light'].classList.remove('active');
        this.el['btn-use-magnet'].classList.remove('active');

        const moneyDiff = this.game.money - oldMoney;
        const repDiff = this.game.reputation - oldRep;
        const customer = this.game.currentCustomer;

        if (transactionResult.success) {
            // 大额交易(>=50元)或连击(>=3)时用加强版音效
            if (moneyDiff >= 50 || transactionResult.combo >= 3) {
                this.playSFX('coinBig');
            } else {
                this.playSFX('coin');
            }
            const satisfiedText = getCustomerDialog(customer, 'satisfied');
            this.setDialogue(customer?.name || '顾客', satisfiedText || '谢谢老板，瓜不错。');
            this.setCustomerMood('happy');
            let toastMsg = `交易成功！收入 ¥${this.game.currentPrice.toFixed(0)}`;
            if (transactionResult.tip > 0) {
                toastMsg += ` 小费 +¥${transactionResult.tip}`;
                this.showFloatText(`+¥${transactionResult.tip} 小费`, window.innerWidth / 2, window.innerHeight * 0.55, 'money');
            }
            this.showToast(toastMsg, 'success');
            this.showMoneyChange(moneyDiff);

            if (transactionResult.combo >= 3) {
                this.showCombo(transactionResult.combo);
            }

            const plateRect = this.el['scale-plate']?.getBoundingClientRect();
            if (plateRect) {
                this.spawnParticles(
                    plateRect.left + plateRect.width / 2,
                    plateRect.top,
                    16,
                    ['#FFE66D', '#69F0AE', '#26C6DA', '#FFD54F']
                );
            }
            this.animateCoinFly(this.el['scale-plate'], moneyDiff);
        } else {
            this.playSFX('error');
            this.setCustomerMood('angry');
            if (checkResult.foundRaw) {
                const foundRawText = getCustomerDialog(customer, 'foundRaw');
                this.setDialogue(customer?.name || '顾客', foundRawText || '这瓜怎么是生的？退钱！');
                this.showToast('顾客发现了生瓜！声望下降！', 'error');
            } else if (checkResult.isInspector) {
                this.setDialogue(customer?.name || '顾客', '我是市场监管的，你这秤/瓜有问题，罚款！');
                this.showToast('被市场监管人员发现作弊！', 'error');
                this.shakeScreen();
            } else {
                const foundMagnetText = getCustomerDialog(customer, 'foundMagnet');
                this.setDialogue(customer?.name || '顾客', foundMagnetText || '你这秤有问题吧？');
                this.showToast('顾客发现秤有问题！声望下降！', 'error');
            }

            const plateRect = this.el['scale-plate']?.getBoundingClientRect();
            if (plateRect) {
                this.spawnParticles(
                    plateRect.left + plateRect.width / 2,
                    plateRect.top,
                    10,
                    ['#FF5252', '#EF5350', '#FF8A65']
                );
            }
        }
        this.el['dialogue-options'].innerHTML = '';

        if (repDiff !== 0) {
            setTimeout(() => this.showReputationChange(repDiff), 300);
        }

        this.el['scale-weight'].textContent = '0.00';
        this.el['scale-price'].textContent = '¥0.00';
        this.el['order-content'].innerHTML = '<span class="order-empty">暂无订单</span>';

        this.updateButtons();
        this.updatePhaseHint();
        this.updateUI();

        this.runWhenResumed(() => {
            this.customerLeave();
        }, 1600);
    }

    showCombo(combo) {
        const el = this.el['combo-display'];
        el.textContent = `${combo} 连击！+¥${Math.min(combo, 10) * 2}`;
        el.classList.add('show');
        setTimeout(() => el.classList.remove('show'), 1500);
    }

    customerLeave() {
        const actor = this.el['customer-actor'];
        this.clearPatienceTimer();
        actor.classList.remove('at-stall');
        actor.classList.add('walking-out');
        this.clearCustomerMood();
        this.hideActorBubble();
        // 清除吸铁石状态：红点 + 按钮高亮
        this.el['magnet-light'].classList.remove('active');
        this.el['btn-use-magnet'].classList.remove('active');

        this.runWhenResumed(() => {
            this.game.phase = 'idle';
            actor.classList.remove('huaqiang-mode', 'walking-out', 'at-stall');
            this.hasCustomer = false;

            if (this.game.customersServed >= this.game.getMaxCustomersPerDay()) {
                this.game.phase = 'dayEnd';
                this.updateButtons();
                this.updatePhaseHint();
                this.renderQueuePreview();
                this.setIdleDialogue();
                this.runWhenResumed(() => this.endDay(), 600);
                return;
            }

            this.spawnNextCustomer();
        }, 700);
    }

    spawnNextCustomer() {
        if (this.game.phase === 'gameOver') return;
        // 城管事件期间暂停顾客入场
        if (this.game.chengguanEvent) return;
        // 每服务完一位顾客后尝试触发城管事件
        if (this.game.rollChengguanEvent()) return;
        this.runWhenResumed(() => this.spawnCustomer(), 400);
    }

    setIdleDialogue() {
        this.setDialogue('系统提示', getNarratorHint('dayEnd'), true);
        this.el['dialogue-options'].innerHTML = '';
    }

    // ===== 顾客 Actor 辅助 =====
    setCustomerMood(mood) {
        const moodEl = this.el['actor-mood'];
        if (!moodEl) return;
        let iconKey = 'neutral';
        if (mood === 'happy') iconKey = 'happy';
        if (mood === 'angry' || mood === 'suspicious') iconKey = 'sad';
        moodEl.innerHTML = ICONS[iconKey] || '';
        moodEl.classList.add('show');
    }

    clearCustomerMood() {
        const moodEl = this.el['actor-mood'];
        if (!moodEl) return;
        moodEl.classList.remove('show');
        moodEl.innerHTML = '';
    }

    // ===== 队列预览 =====
    renderQueuePreview() {
        const container = this.el['queue-avatars'];
        if (!container) return;

        if (!this.game.isBusinessOpen || this.game.phase === 'dayEnd') {
            container.innerHTML = '';
            return;
        }

        const remaining = Math.max(0, this.game.getMaxCustomersPerDay() - this.game.customersServed - 1);
        const showCount = Math.min(remaining, 2);
        const hiddenCount = remaining - showCount;
        const avatars = [];

        // 从预生成队列取实际即将到来的顾客
        const upcoming = this.game.getUpcomingCustomers(showCount);

        container.innerHTML = '';
        for (let i = 0; i < showCount; i++) {
            const customer = upcoming[i];
            if (!customer) continue;

            const avatarUrl = customer.avatarUrl || customer.imageUrl;
            const fallbackHtml = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:${customer.fallbackColor || '#555'};color:#fff;font-size:14px;font-weight:bold;border-radius:50%;">${customer.name?.charAt(0) || '?'}</div>`;

            const div = document.createElement('div');
            div.className = 'queue-avatar';
            div.title = customer.name;

            if (avatarUrl) {
                // 统一使用_getCachedImageUrl取缓存（兼容dataURL和Image对象）
                const avatarCacheKey = customer.avatarUrl ? customer.id + '_avatar' : customer.id;
                const cachedUrl = this._getCachedImageUrl(avatarCacheKey);

                const img = document.createElement('img');
                img.alt = customer.name;

                if (cachedUrl) {
                    // 已缓存立即渲染，无延迟
                    img.src = cachedUrl;
                    div.classList.add('loaded');
                } else {
                    img.src = avatarUrl;
                    let avatarLoaded = false;
                    const avatarTimeoutId = setTimeout(() => {
                        if (!avatarLoaded) {
                            div.innerHTML = fallbackHtml;
                            div.classList.add('loaded');
                        }
                    }, 15000);
                    img.onload = () => {
                        avatarLoaded = true;
                        clearTimeout(avatarTimeoutId);
                        div.classList.add('loaded');
                    };
                    img.onerror = () => {
                        clearTimeout(avatarTimeoutId);
                        div.innerHTML = fallbackHtml;
                        div.classList.add('loaded');
                    };
                }
                div.appendChild(img);
            } else {
                // 无图片URL，直接显示渐变色兜底头像
                div.innerHTML = fallbackHtml;
                div.classList.add('loaded');
            }
            avatars.push(div);
        }

        avatars.forEach(el => container.appendChild(el));

        if (hiddenCount > 0) {
            const countEl = document.createElement('div');
            countEl.className = 'queue-count';
            countEl.title = `还有 ${hiddenCount} 位顾客在排队`;
            countEl.textContent = `+${hiddenCount}`;
            container.appendChild(countEl);
        }
    }

    // ===== 强哥事件 =====
    startHuaqiangDialog() {
        const dialog = this.game.nextHuaqiangDialog();
        this.displayHuaqiangDialog(dialog);
    }

    displayHuaqiangDialog(dialog) {
        if (!dialog) {
            this.customerLeave();
            return;
        }

        // 强哥剧情对话只走底部对话框，不显示头顶气泡
        this.hideActorBubble();

        const speaker = dialog.speaker === '旁白' ? '旁白' : (dialog.speaker || '强哥');
        this.setDialogue(speaker, dialog.text);
        this.el['dialogue-options'].innerHTML = '';

        if (dialog.options && dialog.options.length > 0) {
            dialog.options.forEach(option => {
                const btn = document.createElement('button');
                btn.className = 'dialogue-option-btn huaqiang-option';
                btn.textContent = option.text;
                btn.addEventListener('click', () => this.handleHuaqiangOption(option));
                this.el['dialogue-options'].appendChild(btn);
            });
        } else {
            if (dialog.action === 'smash') {
                this.shakeScreen();
                this.showHuaqiangWarning();
                this.runWhenResumed(() => this.handleHuaqiangFailure(), 1000);
                return;
            }
            if (dialog.action === 'revealCheat') {
                this.showSplitMelonEffect(() => {
                    this.shakeScreen();
                    this.showHuaqiangWarning();
                    this.handleHuaqiangFailure();
                });
                return;
            }
            if (dialog.action === 'revealMagnet') {
                this.shakeScreen();
                this.showHuaqiangWarning();
                this.runWhenResumed(() => this.handleHuaqiangFailure(), 1000);
                return;
            }
            if (dialog.action === 'honestLeave') {
                this.runWhenResumed(() => this.customerLeave(), 800);
                return;
            }
            this.runWhenResumed(() => {
                const next = this.game.nextHuaqiangDialog();
                this.displayHuaqiangDialog(next);
            }, 2200);
        }
    }

    handleHuaqiangOption(option) {
        const targetIndex = option.next;

        if (option.action === 'honest') {
            this.game.phase = 'huaqiangSelecting';
            const honestType = this.game.pickCustomerMelon({ preferredTypes: Object.keys(WATERMELONS).filter(t => t !== 'raw') });
            const honestResult = this.game.selectMelon(honestType);
            if (!honestResult.success) {
                this.showToast('没有熟瓜了，先进点货吧！', 'error');
                return;
            }
            this.placeMelonOnScale(honestType);
            this.runWhenResumed(() => {
                const next = this.game.nextHuaqiangDialog(targetIndex);
                this.displayHuaqiangDialog(next);
            }, 1200);
            return;
        }

        if (option.action === 'cheat') {
            this.game.phase = 'huaqiangSelecting';
            const cheatResult = this.game.selectMelon('raw');
            if (!cheatResult.success) {
                this.showToast('没有生瓜蛋子了，没法糊弄强哥。', 'error');
                return;
            }
            this.placeMelonOnScale('raw');
            this.runWhenResumed(() => {
                const next = this.game.nextHuaqiangDialog(targetIndex);
                this.displayHuaqiangDialog(next);
            }, 1200);
            return;
        }

        if (option.action === 'useMagnet') {
            const magnetResult = this.game.useMagnet();
            if (magnetResult.success) {
                this.el['magnet-light'].classList.add('active');
                this.el['btn-use-magnet'].classList.add('active');
                this.showToast('吸铁石生效！重量增30%，价格额外加价15%！', 'success');
                const priceInfo = this.game.calculatePrice();
                this.animateWeightDisplay(this.game.currentWeight, priceInfo);
            }
            this.runWhenResumed(() => {
                const next = this.game.nextHuaqiangDialog(targetIndex);
                this.displayHuaqiangDialog(next);
            }, 1000);
            return;
        }

        if (option.action === 'normalWeigh') {
            this.game.generateWeight();
            const priceInfo = this.game.calculatePrice();
            this.animateWeightDisplay(this.game.currentWeight, priceInfo);
            this.runWhenResumed(() => {
                const next = this.game.nextHuaqiangDialog(targetIndex);
                this.displayHuaqiangDialog(next);
            }, 1000);
            return;
        }

        if (option.action === 'honestWeigh') {
            this.game.generateWeight();
            const priceInfo = this.game.calculatePrice();
            this.animateWeightDisplay(this.game.currentWeight, priceInfo);
            this.runWhenResumed(() => {
                const next = this.game.nextHuaqiangDialog(targetIndex);
                this.displayHuaqiangDialog(next);
            }, 1200);
            return;
        }

        if (option.action === 'finishHonest') {
            this.game.phase = 'weighing';
            this.game.playerChoice = 'honest';
            this.game.magnetActive = false;
            const checkResult = this.game.checkTransaction();
            const transactionResult = this.game.completeTransaction(checkResult);
            this.clearPatienceTimer();
            this.el['plate-melon'].style.display = 'none';
            this.el['magnet-light'].classList.remove('active');
            this.el['btn-use-magnet'].classList.remove('active');
            this.updateUI();
            this.updateButtons();
            this.updatePhaseHint();
            this.playSFX('coinBig');
            this.showToast(`交易成功！收入 ¥${this.game.currentPrice.toFixed(0)}`, 'success');
            this.showMoneyChange(this.game.currentPrice);
            this.animateCoinFly(this.el['scale-plate'], this.game.currentPrice);
            this.el['scale-weight'].textContent = '0.00';
            this.el['scale-price'].textContent = '¥0.00';
            this.el['order-content'].innerHTML = '<span class="order-empty">暂无订单</span>';
            const next = this.game.nextHuaqiangDialog(targetIndex);
            this.displayHuaqiangDialog(next);
            return;
        }

        const next = this.game.nextHuaqiangDialog(targetIndex);
        this.displayHuaqiangDialog(next);
    }

    // ===== 营业流程 =====
    _doStartBusiness() {
        const result = this.game.startBusiness();
        if (result && result.success) {
            this.showToast('开始营业！顾客马上就来', 'success');
            this.applySceneBackground();
            this.renderMelonStrip();
            this.updateNewsTickerContent();
            this.showGameNewsTicker(true);
            this.updateUI();
            this.updateButtons();
            this.updatePhaseHint();
            this.renderQueuePreview();
            this.startChallengeTimerTick();
            this.updateChallengeGoalPanel();
            // 预加载当天顾客图片
            if (this.game._dayCustomerQueue) {
                this.preloadDayCustomers(this.game._dayCustomerQueue);
            }
            // 教程活跃时直接生成顾客；否则按剧情/普通流程
            if (this._guideActive) {
                this.runWhenResumed(() => this.spawnCustomer(), 800);
            } else if (this.game.gameMode === 'story' && this.game.isStoryChapterDay()) {
                this.runWhenResumed(() => this.showChapterIntro(), 400);
            } else {
                this.runWhenResumed(() => this.spawnCustomer(), 800);
            }
        }
    }

    startBusiness() {
        if (this.game.gameOver) {
            this.showGameOver();
            return;
        }
        this._startAfterRestock = true;
        this.showRestockModal();
    }

    // ===== 模式选择 =====
    selectMode(mode) {
        const selectedMode = mode || 'classic';
        if (!this.isModeUnlocked(selectedMode)) {
            const config = GAME_MODES[selectedMode];
            const req = config?.unlockRequirement;
            let msg = '该模式尚未解锁。';
            if (req?.type === 'modeDay' && req.mode) {
                msg = `需要在${GAME_MODES[req.mode]?.name || req.mode}中到达第 ${req.value} 天才能解锁。`;
            } else if (req?.type === 'classicDay') {
                msg = `需要在经典模式中到达第 ${req.value} 天才能解锁。`;
            } else if (req?.type === 'day') {
                msg = `需要存活到第 ${req.value} 天才能解锁。`;
            }
            this.showToast(msg, 'warning');
            return;
        }
        this.showLoadingScreen(selectedMode);
    }

    showLoadingScreen(mode) {
        const screen = this.el['loading-screen'];
        const modeName = this.el['loading-mode-name'];
        const modeDesc = this.el['loading-mode-desc'];
        const progressBar = this.el['loading-progress-bar'];
        if (!screen || !modeName || !modeDesc || !progressBar) return;

        const config = (typeof GAME_MODES !== 'undefined' && GAME_MODES[mode]) ? GAME_MODES[mode] : null;
        modeName.textContent = config?.name || '经典模式';
        progressBar.style.width = '0%';
        screen.classList.remove('hidden');
        screen.style.display = 'flex';

        if (typeof gameAudio !== 'undefined') {
            gameAudio.playBGM();
        }

        // 趣味加载台词（随进度切换，不重复）
        const loadingLines = [
            '正在擦拭秤砣上的铁锈...',
            '正在给强哥挑生瓜蛋子...',
            '正在把城管引到隔壁街...',
            '正在往西瓜上喷水装新鲜...',
            '正在研究今日市场行情...',
            '正在默背讨价还价口诀...',
            '正在擦亮招牌准备接客...',
            '正在把大瓜摆到最显眼位置...',
            '滴滴滴——吸铁石充电中...',
            '正在给黑美人瓜打蜡抛光...',
            '正在确认今天的特殊顾客名单...',
            '正在打电话催供货商送8424...',
            '正在给掌柜倒杯茶提神...',
        ];

        // 每日贴士轮播
        const tipText = this.el['loading-tip-text'];
        const tips = (typeof DAILY_TIPS !== 'undefined' && DAILY_TIPS.length) ? DAILY_TIPS : [];
        let tipIndex = 0;
        if (tipText && tips.length) {
            tipText.textContent = tips[0];
        }
        const tipInterval = tips.length > 1 ? setInterval(() => {
            tipIndex = (tipIndex + 1) % tips.length;
            if (tipText) tipText.textContent = tips[tipIndex];
        }, 3500) : null;

        // 提前初始化游戏模式以获取当日顾客队列
        this.game.startMode(mode);

        const dayQueue = this.game._dayCustomerQueue || [];

        // 第1位顾客：头像 + 全身图必须真正加载完才能进游戏（确保玩家一看到就是正常图片）
        const firstType = dayQueue[0];
        const firstCustomer = firstType ? CUSTOMERS[firstType] : null;
        const firstMustLoad = [];
        if (firstCustomer) {
            if (firstCustomer.avatarUrl && !this.isImageCached(firstType + '_avatar', 'avatar')) {
                firstMustLoad.push(this._preloadSingleImage(firstType + '_avatar', firstCustomer.avatarUrl, 'avatar'));
            }
            if (firstCustomer.imageUrl && !this.isImageCached(firstType, 'full')) {
                firstMustLoad.push(this._preloadSingleImage(firstType, firstCustomer.imageUrl, 'full'));
            }
        }

        // 第2、3位顾客：并行加载，但不阻塞进入游戏
        const PRIORITY_OPTIONAL = 3;
        const optionalTypes = [...new Set(dayQueue.slice(0, PRIORITY_OPTIONAL))].filter(t => t !== firstType);
        const optionalTasks = [];
        optionalTypes.forEach(type => {
            const c = CUSTOMERS[type];
            if (!c) return;
            if (c.avatarUrl && !this.isImageCached(type + '_avatar', 'avatar')) {
                optionalTasks.push(this._preloadSingleImage(type + '_avatar', c.avatarUrl, 'avatar'));
            }
            if (c.imageUrl && !this.isImageCached(type, 'full')) {
                optionalTasks.push(this._preloadSingleImage(type, c.imageUrl, 'full'));
            }
        });

        const totalPriority = firstMustLoad.length + optionalTasks.length + 1;
        let loadedCount = 0;
        let lastLineIndex = -1;
        let loadingDone = false;
        let _skipBtn = null;

        const finishLoading = () => {
            if (loadingDone) return;
            loadingDone = true;
            if (tipInterval) clearInterval(tipInterval);
            if (_skipBtn) _skipBtn.remove();
            progressBar.style.width = '100%';
            modeDesc.textContent = '准备出摊！';
            setTimeout(() => {
                screen.classList.add('hidden');
                setTimeout(() => { screen.style.display = 'none'; }, 400);
                this._enterGameModeDirect(mode);
            }, 400);
        };

        // 更新加载台词
        const updateLoadLine = () => {
            let lineIndex;
            do {
                lineIndex = Math.floor(Math.random() * loadingLines.length);
            } while (lineIndex === lastLineIndex && loadingLines.length > 1);
            lastLineIndex = lineIndex;
            modeDesc.textContent = loadingLines[lineIndex];
        };

        const onPriorityLoaded = () => {
            loadedCount++;
            const progress = Math.round((loadedCount / totalPriority) * 100);
            progressBar.style.width = `${Math.min(progress, 95)}%`;
            if (loadedCount % 2 === 0) updateLoadLine();
        };

        // 绑定计数
        firstMustLoad.forEach(p => p.then(() => onPriorityLoaded()));
        optionalTasks.forEach(p => p.then(() => onPriorityLoaded()));

        // 添加"直接开始"按钮
        const skipBtn = document.createElement('button');
        skipBtn.textContent = '直接开始';
        skipBtn.style.cssText = 'position:absolute;bottom:15px;right:20px;padding:6px 18px;background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);border-radius:6px;color:#ccc;font-size:13px;cursor:pointer;z-index:10;';
        skipBtn.onmouseenter = () => { skipBtn.style.background = 'rgba(255,255,255,0.25)'; skipBtn.style.color = '#fff'; };
        skipBtn.onmouseleave = () => { skipBtn.style.background = 'rgba(255,255,255,0.15)'; skipBtn.style.color = '#ccc'; };
        skipBtn.onclick = () => finishLoading();
        screen.appendChild(skipBtn);
        _skipBtn = skipBtn;

        // 必须条件：第1位顾客图片全部加载完（永不超时，必须等完） + 可选任务最多等2秒
        const firstReady = Promise.allSettled(firstMustLoad);
        const optionalWait = Promise.allSettled(optionalTasks).then(() => new Promise(res => setTimeout(res, 500)));
        const optionalSoft = new Promise(res => setTimeout(res, 2500));

        // 同时让进度条走完最后一步
        firstReady.then(() => {
            loadedCount = Math.max(loadedCount, firstMustLoad.length);
            onPriorityLoaded();
        });

        // 最终进入游戏：等第1位图片ready，且至少显示1.2秒的加载过渡
        const minDisplay = new Promise(res => setTimeout(res, 1200));
        Promise.all([firstReady, minDisplay, Promise.race([optionalWait, optionalSoft])]).then(() => finishLoading());

        // 后台异步预加载其余所有顾客图片（不阻塞进入游戏）
        this._backgroundPreloadAllImages();
    }

    // 后台静默预加载所有顾客图片，不阻塞游戏
    _backgroundPreloadAllImages() {
        if (typeof CUSTOMERS === 'undefined') return;
        let idx = 0;
        const keys = Object.keys(CUSTOMERS);
        const batch = () => {
            // 每次加载2个顾客的图片（4张），避免一次性占用太多带宽
            for (let i = 0; i < 2 && idx < keys.length; i++, idx++) {
                const c = CUSTOMERS[keys[idx]];
                if (!c) continue;
                if (c.avatarUrl && !this.isImageCached(keys[idx] + '_avatar')) {
                    this._preloadSingleImage(keys[idx] + '_avatar', c.avatarUrl, 'avatar');
                }
                if (c.imageUrl && !this.isImageCached(keys[idx])) {
                    this._preloadSingleImage(keys[idx], c.imageUrl, 'full');
                }
            }
            if (idx < keys.length) {
                setTimeout(batch, 300);
            }
        };
        batch();
    }

    _collectAllImageTasks() {
        const tasks = [];
        if (typeof CUSTOMERS !== 'undefined') {
            for (const key in CUSTOMERS) {
                const c = CUSTOMERS[key];
                if (c.imageUrl) {
                    tasks.push({ cacheKey: key, url: c.imageUrl, type: 'full' });
                }
                if (c.avatarUrl) {
                    tasks.push({ cacheKey: key + '_avatar', url: c.avatarUrl, type: 'avatar' });
                }
            }
        }
        return tasks;
    }

    _enterGameMode(mode) {
        this.game.startMode(mode);
        this._enterGameModeDirect(mode);
    }

    // 加载界面已提前调用过 startMode，直接进入游戏场景
    _enterGameModeDirect(mode) {
        const menu = document.getElementById('main-menu');
        if (menu) menu.classList.add('hidden');
        
        if (mode === 'story') {
            this.applySceneBackground();
            this.renderMelonStrip();
            this.updateUI();
            this.updateButtons();
            this.updatePhaseHint();
            this.markTutorialSeen();
            this.setIdleState();
        } else if (mode === 'challenge' || mode === 'endless') {
            this.applySceneBackground();
            this.renderMelonStrip();
            this.updateUI();
            this.updateButtons();
            this.updatePhaseHint();
            this.markTutorialSeen();
            this.runWhenResumed(() => {
                this.showModeIntro();
            }, 400);
        } else {
            this.applySceneBackground();
            this.renderMelonStrip();
            this.updateUI();
            this.updateButtons();
            this.updatePhaseHint();
            if (!this.hasSeenTutorial()) {
                this.setIdleState();
                setTimeout(() => this.showTutorial(), 600);
            } else {
                this.startBusiness();
            }
        }
    }

    isModeUnlocked(mode) {
        if (typeof GAME_MODES === 'undefined') return true;
        const config = GAME_MODES[mode];
        if (!config || !config.unlockRequirement) return true;

        // 已解锁的模式永久保留（优先内存，再读存档兜底）
        if (this.game && this.game.unlockedModes && this.game.unlockedModes.has(mode)) {
            return true;
        }
        try {
            const save = localStorage.getItem('watermelonGame');
            const data = save ? JSON.parse(save) : null;
            const savedUnlocked = data?.unlockedModes;
            if (Array.isArray(savedUnlocked) && savedUnlocked.includes(mode)) {
                return true;
            }
        } catch (e) {}

        const req = config.unlockRequirement;
        // 按指定模式已到达天数解锁
        if (req.type === 'modeDay' && req.mode) {
            return (this.game?.modeMaxDays?.[req.mode] || 0) >= req.value;
        }
        // 兼容旧配置：按经典模式天数解锁
        if (req.type === 'classicDay') {
            return (this.game?.modeMaxDays?.['classic'] || 0) >= req.value;
        }
        // 按全局最高天数解锁
        if (req.type === 'day') {
            try {
                const save = localStorage.getItem('watermelonGame');
                const data = save ? JSON.parse(save) : null;
                const maxDay = data?.maxDayReached || data?.totalPlayedDays || data?.day || 1;
                return maxDay >= req.value;
            } catch (e) {
                return false;
            }
        }
        return true;
    }

    continueSavedGame() {
        const menu = document.getElementById('main-menu');
        if (menu) menu.classList.add('hidden');
        this.game.loadGame();
        this.applySceneBackground();
        this.updateUI();
        this.updateWeatherIcon();
        this.updatePhaseHint();
        this.renderAchievementTracker();
        this.showToast('欢迎回来，继续经营！', 'success');
    }

    checkContinueSave() {
        const btn = this.el['btn-continue-save'];
        const tag = this.el['footer-save-tag'];
        if (!btn) return;
        try {
            const raw = localStorage.getItem('watermelonGame');
            if (raw) {
                btn.style.display = 'flex';
                const save = JSON.parse(raw);
                if (tag && save.day) tag.textContent = `第 ${save.day} 天`;
            } else {
                btn.style.display = 'none';
            }
        } catch (e) {
            btn.style.display = 'none';
        }
    }

    // ===== 主菜单增强 =====
    renderMenuOverview() {
        const container = this.el['player-overview'];
        const empty = container?.querySelector('.overview-empty');
        const stats = container?.querySelector('.overview-stats');
        if (!container) return;

        try {
            const raw = localStorage.getItem('watermelonGame');
            if (!raw) {
                if (empty) empty.style.display = 'block';
                if (stats) stats.style.display = 'none';
                return;
            }
            const save = JSON.parse(raw);
            if (empty) empty.style.display = 'none';
            if (stats) stats.style.display = 'flex';

            const dayEl = this.el['overview-day'];
            const moneyEl = this.el['overview-money'];
            const repEl = this.el['overview-reputation'];
            const questEl = this.el['overview-quests'];

            if (dayEl) dayEl.textContent = `第 ${save.day || 1} 天`;
            if (moneyEl) moneyEl.textContent = this.formatMoney(save.money || 0);
            if (repEl) repEl.textContent = save.reputation || 50;
            if (questEl) {
                const completed = save.completedQuests ? save.completedQuests.length : 0;
                questEl.textContent = `${completed} 个`;
            }
        } catch (e) {
            if (empty) empty.style.display = 'block';
            if (stats) stats.style.display = 'none';
        }
    }

    spawnMenuParticles() {
        const container = this.el['menu-particles'];
        if (!container) return;
        container.innerHTML = '';
        const types = ['melon', 'coin', 'leaf'];
        const count = 22;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('div');
            const type = types[Math.floor(Math.random() * types.length)];
            p.className = `menu-particle ${type}`;
            p.style.left = Math.random() * 100 + '%';
            p.style.top = Math.random() * 100 + '%';
            const duration = 16 + Math.random() * 20;
            const delay = -Math.random() * duration;
            p.style.animation = `menuParticleFloat ${duration}s ease-in-out ${delay}s infinite`;
            container.appendChild(p);
        }

        // 动态注入关键帧（避免硬编码在 CSS 中过多的变体）
        if (!document.getElementById('menu-particle-keyframes')) {
            const style = document.createElement('style');
            style.id = 'menu-particle-keyframes';
            style.textContent = `
                @keyframes menuParticleFloat {
                    0%, 100% { transform: translate(0, 0) rotate(0deg); opacity: 0.45; }
                    25% { opacity: 0.7; }
                    50% { transform: translate(${30 + Math.random() * 40}px, -${80 + Math.random() * 60}px) rotate(${90 + Math.random() * 90}deg); opacity: 0.55; }
                    75% { opacity: 0.75; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    rotateDailyTip() {
        const el = this.el['loading-tip-text'];
        if (!el || typeof DAILY_TIPS === 'undefined') return;
        const tips = DAILY_TIPS;
        const dayIndex = new Date().getDate();
        const tip = tips[dayIndex % tips.length];
        el.textContent = tip;
    }

    // ===== 设置 =====
    loadSettings() {
        try {
            const raw = localStorage.getItem('watermelonSettings');
            this.settings = raw ? JSON.parse(raw) : { bgm: true, sfx: true, floatingText: true };
        } catch (e) {
            this.settings = { bgm: true, sfx: true, floatingText: true };
        }
        this.applySettingsUI();
        this.applyAudioSettings();
        if (this.settings.floatingText === false) {
            document.body.classList.add('disable-floating-text');
        }
    }

    saveSettings() {
        try {
            localStorage.setItem('watermelonSettings', JSON.stringify(this.settings));
        } catch (e) {}
    }

    applySettingsUI() {
        const bgm = this.el['setting-bgm'];
        const sfx = this.el['setting-sfx'];
        const floating = this.el['setting-floating-text'];
        if (bgm) bgm.checked = !!this.settings.bgm;
        if (sfx) sfx.checked = !!this.settings.sfx;
        if (floating) floating.checked = !!this.settings.floatingText;
    }

    applyAudioSettings() {
        if (typeof gameAudio === 'undefined') return;
        gameAudio.setBGMEnabled(!!this.settings.bgm);
        gameAudio.setSFXEnabled(!!this.settings.sfx);
    }

    showSettings() {
        const modal = this.el['settings-modal'];
        if (!modal) return;
        // 如果菜单栏打开，先关闭它，避免设置弹窗被遮挡或视觉重叠
        this.hideMenu();
        modal.style.display = 'flex';
        modal.style.zIndex = '1000';
        this.pushPause();
    }

    hideSettings() {
        const modal = this.el['settings-modal'];
        if (!modal) return;
        modal.style.display = 'none';
        this.popPause();
    }

    clearSaveData() {
        if (!confirm('确定要清除所有本地存档和设置吗？此操作不可恢复。')) return;
        // 使用 setTimeout 避免在 TRAE 环境下与 React 状态更新冲突
        setTimeout(() => {
            try {
                // 清除旧版单存档
                localStorage.removeItem('watermelonGame');
                // 清除新版全局存档和分模式存档
                localStorage.removeItem('watermelonGame_global');
                localStorage.removeItem('watermelonGame_classic');
                localStorage.removeItem('watermelonGame_story');
                localStorage.removeItem('watermelonGame_challenge');
                localStorage.removeItem('watermelonGame_endless');
                // 清除设置
                localStorage.removeItem('watermelonSettings');
            } catch (e) {}
            this.showToast('本地存档已清除', 'success');
            this.checkContinueSave();
            this.renderMenuOverview();
            this.settings = { bgm: true, sfx: true, floatingText: true };
            this.applySettingsUI();
        }, 0);
    }

    showCredits() {
        const modal = document.getElementById('credits-modal');
        if (modal) modal.style.display = 'flex';
    }

    hideCredits() {
        const modal = document.getElementById('credits-modal');
        if (modal) modal.style.display = 'none';
    }

    showAbout() {
        const modal = document.getElementById('about-modal');
        if (modal) modal.style.display = 'flex';
    }

    hideAbout() {
        const modal = document.getElementById('about-modal');
        if (modal) modal.style.display = 'none';
    }

    // ===== 收摊 =====
    endDay() {
        if (!this.game.isBusinessOpen) return;

        this.stopChallengeTimerTick();
        this.clearPatienceTimer();
        const result = this.game.endDay();
        this.showToast(result.message, 'success');
        this.showDaySummary(result);

        this.setActorIdle();
        this.el['plate-melon'].style.display = 'none';
        this.el['scale-weight'].textContent = '0.00';
        this.el['scale-price'].textContent = '¥0.00';
        this.el['magnet-light'].classList.remove('active');
        this.el['btn-use-magnet'].classList.remove('active');
        this.el['order-content'].innerHTML = '<span class="order-empty">暂无订单</span>';

        this.isHuaqiangMode = false;

        this.updateUI();
        this.updateButtons();
        this.updatePhaseHint();
        this.renderQueuePreview();
        this.renderMelonStrip();
    }

    showDaySummary(summary) {
        this.pushPause();
        this._lastSummary = summary;
        console.log('[UI] showDaySummary rating:', summary.rating, 'hasChapterGoals:', !!summary.chapterGoals, 'mode:', this.game.gameMode);
        this.el['summary-day'].textContent = this.game.day - 1;

        const goals = summary.chapterGoals && summary.chapterGoals.length > 0 ? summary.chapterGoals : summary.goals;
        const goalsTitle = summary.chapterGoals && summary.chapterGoals.length > 0 ? '章节目标' : '每日目标';

        // 剧情模式章节完成/失败提示
        let chapterBanner = '';
        if (this.game.gameMode === 'story' && summary.chapterGoals && summary.chapterGoals.length > 0) {
            if (summary.storyFailed || summary.storyRetry) {
                const reason = summary.failedGoal ? `${summary.failedGoal.name}未达标` : (summary.failedRequirement ? '资金或声望不足' : '章节目标未达成');
                chapterBanner = `<div class="summary-chapter-banner failed"><span class="banner-icon">${ICONS.cross}</span>章节失败：${reason}<br><span style="font-size:13px;color:#FFB74D;margin-top:4px;display:inline-block;">点击「重新挑战」可以重新挑战本天</span></div>`;
            } else if (summary.storyVictory) {
                chapterBanner = `<div class="summary-chapter-banner victory"><span class="banner-icon">${ICONS.check}</span>剧情通关！你证明了自己的实力</div>`;
            } else {
                chapterBanner = `<div class="summary-chapter-banner success"><span class="banner-icon">${ICONS.check}</span>章节目标达成，进入下一章</div>`;
            }
        }

        const goalsHtml = goals.map(g => `
            <div class="summary-goal ${g.achieved ? 'achieved' : ''}">
                <span><span class="goal-icon">${ICONS[g.achieved ? 'check' : 'cross']}</span>${g.name}</span>
                <span>${g.unit === '¥' ? this.formatMoney(g.current) : g.current}/${g.unit === '¥' ? this.formatMoney(g.target) : g.target}${g.unit === '¥' ? '' : g.unit}</span>
            </div>
        `).join('');

        const transactionsHtml = summary.transactions.length > 0 ? `
            <div class="summary-transactions">
                <div class="summary-section-title">经营记录</div>
                ${summary.transactions.map(t => `
                    <div class="summary-transaction ${t.success ? 'success' : 'fail'}">
                        <span>${t.customer}</span>
                        <span>${WATERMELONS[t.type].name}</span>
                        <span>${t.success ? '+' : ''}${this.formatMoney(t.profit)}</span>
                    </div>
                `).join('')}
            </div>
        ` : '<div class="summary-empty">今天还没有成交记录</div>';

        this.el['summary-content'].innerHTML = `
            ${chapterBanner}
            ${summary.rating ? `
            <div class="day-rating-badge" style="--rating-color:${summary.rating.color}">
                <div class="day-rating-grade">${summary.rating.grade}</div>
                <div class="day-rating-label">${summary.rating.label}</div>
            </div>` : ''}
            <div class="summary-stats">
                <div class="summary-stat">
                    <span>今日营收</span>
                    <span class="value">${this.formatMoney(summary.revenue)}</span>
                </div>
                <div class="summary-stat ${summary.profit < 0 ? 'negative' : ''}">
                    <span>今日利润</span>
                    <span class="value">${this.formatMoney(summary.profit)}</span>
                </div>
                <div class="summary-stat">
                    <span>服务顾客</span>
                    <span class="value">${summary.customers} 人</span>
                </div>
                <div class="summary-stat ${summary.complaints > 0 ? 'negative' : ''}">
                    <span>顾客投诉</span>
                    <span class="value">${summary.complaints} 次</span>
                </div>
                ${summary.spoiled ? `<div class="summary-stat negative"><span>损耗扔瓜</span><span class="value">${summary.spoiled} 个</span></div>` : ''}
            </div>
            <div class="summary-goals">
                <div class="summary-section-title">${goalsTitle}</div>
                ${goalsHtml}
            </div>
            ${transactionsHtml}
            ${summary.extraMessage ? `<div class="summary-extra">${summary.extraMessage}</div>` : ''}
        `;

        const okBtn = this.el['btn-summary-ok'];
        if (okBtn) {
            okBtn.textContent = (summary.storyRetry || summary.storyFailed) ? '重新挑战' : '继续经营';
        }

        this.el['day-summary-modal'].style.display = 'flex';
    }

    // ===== 成就墙 =====
    showAchievementWall() {
        const modal = this.el['achievement-wall-modal'];
        if (!modal) return;
        this.pushPause();
        modal.style.display = 'flex';

        const globalData = this._collectGlobalQuestData();
        const quests = typeof QUESTS !== 'undefined' ? Object.values(QUESTS) : [];
        const totalStars = quests.length * 3;
        const earnedStars = quests.reduce((sum, q) => {
            const p = globalData.progress[q.id];
            return sum + (p?.starClaimed?.filter(Boolean).length || 0);
        }, 0);

        // 汇总信息
        const summaryEl = this.el['achievement-wall-summary'];
        if (summaryEl) {
            summaryEl.innerHTML = `
                <div class="wall-stats">
                    <div class="wall-stars-total">
                        <span class="wall-star-icon">★</span>
                        <strong>${earnedStars}</strong> / ${totalStars} 颗星
                    </div>
                    <div class="wall-quests-total">已解锁成就 ${globalData.completed.length} / ${quests.length}</div>
                </div>
            `;
        }

        // 渲染置物架
        const contentEl = this.el['achievement-wall-content'];
        if (!contentEl || typeof QUESTS === 'undefined') return;

        // 按 shelf 分层
        const shelves = { top: [], middle: [], bottom: [] };
        quests.forEach(q => {
            const shelf = q.shelf || 'middle';
            if (!shelves[shelf]) shelves[shelf] = [];
            shelves[shelf].push(q);
        });

        const shelfLabels = { top: '上层 · 主线 & 收藏', middle: '中层 · 声望 & 服务', bottom: '底层 · 技能 & 经营' };

        let html = '<div class="trophy-wall">';
        for (const shelfKey of ['top', 'middle', 'bottom']) {
            const shelfQuests = shelves[shelfKey] || [];
            html += `
                <div class="trophy-shelf">
                    <div class="shelf-label">${shelfLabels[shelfKey] || ''}</div>
                    <div class="shelf-row">
                        ${shelfQuests.map(q => this._renderTrophyItem(q, globalData)).join('')}
                    </div>
                    <div class="shelf-board"></div>
                </div>
            `;
        }
        html += '</div>';

        contentEl.innerHTML = html;

        // 首次打开引导
        if (!this.hasSeenWallGuide()) {
            setTimeout(() => this.showAchievementWallGuide(), 400);
        }
    }

    hideAchievementWall() {
        const modal = this.el['achievement-wall-modal'];
        if (modal) modal.style.display = 'none';
        this.popPause();
    }

    _collectGlobalQuestData() {
        const allCompleted = [];
        const allProgress = {};
        const modes = ['classic', 'story', 'challenge', 'endless'];

        for (const mode of modes) {
            try {
                const raw = localStorage.getItem('watermelonGame_' + mode);
                if (raw) {
                    const data = JSON.parse(raw);
                    if (Array.isArray(data.completedQuests)) {
                        data.completedQuests.forEach(id => { if (!allCompleted.includes(id)) allCompleted.push(id); });
                    }
                    if (data.questProgress) {
                        for (const id in data.questProgress) {
                            const p = data.questProgress[id];
                            if (!allProgress[id]) {
                                allProgress[id] = { current: 0, starClaimed: [false, false, false] };
                            }
                            allProgress[id].current = Math.max(allProgress[id].current, p.current || 0);
                            if (p.starClaimed) {
                                for (let i = 0; i < 3; i++) {
                                    if (p.starClaimed[i]) allProgress[id].starClaimed[i] = true;
                                }
                            }
                        }
                    }
                }
            } catch (e) {}
        }

        // 兼容旧存档
        try {
            const raw = localStorage.getItem('watermelonGame');
            if (raw) {
                const data = JSON.parse(raw);
                if (Array.isArray(data.completedQuests)) {
                    data.completedQuests.forEach(id => { if (!allCompleted.includes(id)) allCompleted.push(id); });
                }
            }
        } catch (e) {}

        return { completed: allCompleted, progress: allProgress };
    }

    _isQuestGloballyAvailable(questId, globalData) {
        if (typeof QUESTS === 'undefined') return false;
        const quest = QUESTS[questId];
        if (!quest) return false;
        return quest.prerequisites.every(pid => globalData.completed.includes(pid));
    }

    _getTrophySvg(trophyType, earnedStars) {
        const hasAny = earnedStars > 0;
        const baseColor = hasAny ? '#FFD740' : '#555';
        const glowFilter = hasAny ? 'filter: drop-shadow(0 0 8px rgba(255,215,64,0.6));' : '';

        const svgs = {
            cup: `<svg viewBox="0 0 64 72" style="${glowFilter}">
                <path d="M14 10h36v18c0 16-10 28-18 28s-18-12-18-28V10z" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <path d="M14 10h36v6H14z" fill="#FFA000" opacity="${hasAny ? 1 : 0.3}"/>
                <path d="M6 14h6v14c0 12-6 18-6 18 0-10 0-32 0-32z" fill="${baseColor}" opacity="${hasAny ? 0.8 : 0.4}"/>
                <path d="M58 14h-6v14c0 12 6 18 6 18 0-10 0-32 0-32z" fill="${baseColor}" opacity="${hasAny ? 0.8 : 0.4}"/>
                <ellipse cx="32" cy="58" rx="14" ry="4" fill="#FFA000" opacity="${hasAny ? 0.8 : 0.3}"/>
                <rect x="26" y="62" width="12" height="8" rx="2" fill="#FFA000" opacity="${hasAny ? 1 : 0.4}"/>
            </svg>`,
            coin: `<svg viewBox="0 0 64 64" style="${glowFilter}">
                <circle cx="32" cy="32" r="24" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <circle cx="32" cy="32" r="18" fill="#FFB300" opacity="${hasAny ? 0.9 : 0.3}"/>
                <text x="32" y="40" text-anchor="middle" font-size="22" font-weight="bold" fill="#B8860B" opacity="${hasAny ? 1 : 0.4}">¥</text>
            </svg>`,
            goldbar: `<svg viewBox="0 0 64 56" style="${glowFilter}">
                <rect x="6" y="16" width="52" height="24" rx="4" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <rect x="6" y="16" width="52" height="8" fill="#FFA000" opacity="${hasAny ? 0.7 : 0.3}"/>
                <rect x="10" y="26" width="44" height="4" fill="#FFF176" opacity="${hasAny ? 0.5 : 0.2}"/>
            </svg>`,
            star: `<svg viewBox="0 0 64 64" style="${glowFilter}">
                <polygon points="32,4 40,24 62,26 44,40 50,62 32,50 14,62 20,40 2,26 24,24" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <polygon points="32,14 37,26 50,27 40,36 43,50 32,43 21,50 24,36 14,27 27,26" fill="#FFF176" opacity="${hasAny ? 0.6 : 0.2}"/>
            </svg>`,
            shield: `<svg viewBox="0 0 64 72" style="${glowFilter}">
                <path d="M32 4l22 8v20c0 18-10 32-22 36-12-4-22-18-22-36V12l22-8z" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <path d="M32 12l16 6v14c0 12-7 22-16 26-9-4-16-14-16-26V18l16-6z" fill="#FFF176" opacity="${hasAny ? 0.3 : 0.15}"/>
            </svg>`,
            handshake: `<svg viewBox="0 0 64 56" style="${glowFilter}">
                <rect x="4" y="16" width="18" height="24" rx="4" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <rect x="42" y="16" width="18" height="24" rx="4" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <ellipse cx="32" cy="28" rx="14" ry="10" fill="#FFA000" opacity="${hasAny ? 0.7 : 0.3}"/>
            </svg>`,
            melon: `<svg viewBox="0 0 64 64" style="${glowFilter}">
                <ellipse cx="32" cy="36" rx="24" ry="22" fill="${hasAny ? '#66BB6A' : '#4a4a4a'}" opacity="${hasAny ? 1 : 0.5}"/>
                <path d="M32 14c-8 0-16 6-24 22 8 16 16 22 24 22s16-6 24-22c-8-16-16-22-24-22z" fill="${hasAny ? '#4CAF50' : '#3a3a3a'}" opacity="${hasAny ? 0.9 : 0.4}"/>
                <path d="M32 14v-8" stroke="#8D6E63" stroke-width="3" stroke-linecap="round" opacity="${hasAny ? 1 : 0.4}"/>
            </svg>`,
            medal: `<svg viewBox="0 0 64 72" style="${glowFilter}">
                <circle cx="32" cy="30" r="22" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <circle cx="32" cy="30" r="14" fill="#FFA000" opacity="${hasAny ? 0.7 : 0.3}"/>
                <path d="M22 52l10 16 10-16" stroke="${baseColor}" stroke-width="4" fill="none" opacity="${hasAny ? 0.8 : 0.4}"/>
            </svg>`,
            mask: `<svg viewBox="0 0 64 56" style="${glowFilter}">
                <ellipse cx="32" cy="28" rx="22" ry="20" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <ellipse cx="24" cy="26" rx="6" ry="8" fill="#1a1a2e" opacity="${hasAny ? 0.9 : 0.4}"/>
                <ellipse cx="40" cy="26" rx="6" ry="8" fill="#1a1a2e" opacity="${hasAny ? 0.9 : 0.4}"/>
                <path d="M26 40c2 4 10 4 12 0" stroke="#1a1a2e" stroke-width="2" fill="none" opacity="${hasAny ? 0.7 : 0.3}"/>
            </svg>`,
            hammer: `<svg viewBox="0 0 64 72" style="${glowFilter}">
                <rect x="14" y="6" width="36" height="16" rx="3" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <rect x="14" y="6" width="36" height="6" fill="#CFD8DC" opacity="${hasAny ? 0.4 : 0.2}"/>
                <rect x="28" y="22" width="8" height="44" rx="2" fill="#8D6E63" opacity="${hasAny ? 1 : 0.4}"/>
            </svg>`,
            magnet: `<svg viewBox="0 0 64 64" style="${glowFilter}">
                <path d="M12 10h10v28c0 6-4 10-10 10V10z" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <path d="M52 10H42v28c0 6 4 10 10 10V10z" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <rect x="12" y="10" width="40" height="8" fill="#E91E63" opacity="${hasAny ? 0.9 : 0.3}"/>
                <path d="M12 48v6c0 12 10 12 20 12s20 0 20-12v-6" stroke="${baseColor}" stroke-width="4" fill="none" opacity="${hasAny ? 0.7 : 0.3}"/>
            </svg>`,
            gang: `<svg viewBox="0 0 64 56" style="${glowFilter}">
                <circle cx="20" cy="24" r="12" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <circle cx="44" cy="24" r="12" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <circle cx="32" cy="18" r="12" fill="#FFA000" opacity="${hasAny ? 0.8 : 0.3}"/>
                <path d="M8 48c0-8 10-14 12-14s12 6 12 14" stroke="${baseColor}" stroke-width="3" fill="none" opacity="${hasAny ? 0.8 : 0.4}"/>
                <path d="M32 48c0-8 10-14 12-14s12 6 12 14" stroke="${baseColor}" stroke-width="3" fill="none" opacity="${hasAny ? 0.8 : 0.4}"/>
            </svg>`,
            camera: `<svg viewBox="0 0 64 56" style="${glowFilter}">
                <rect x="4" y="12" width="56" height="36" rx="6" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <rect x="10" y="6" width="18" height="8" rx="2" fill="#FFA000" opacity="${hasAny ? 0.8 : 0.3}"/>
                <circle cx="32" cy="30" r="10" fill="#1a1a2e" opacity="${hasAny ? 0.9 : 0.4}"/>
                <circle cx="32" cy="30" r="6" fill="${baseColor}" opacity="${hasAny ? 0.5 : 0.2}"/>
            </svg>`,
            umbrella: `<svg viewBox="0 0 64 72" style="${glowFilter}">
                <path d="M32 8c-14 0-24 10-26 22 2 0 4 2 4 4h44c0-2 2-4 4-4-2-12-12-22-26-22z" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <path d="M32 8v54" stroke="#8D6E63" stroke-width="3" stroke-linecap="round" opacity="${hasAny ? 1 : 0.4}"/>
                <path d="M32 62c-4 2-4 6 0 8" stroke="#8D6E63" stroke-width="3" fill="none" stroke-linecap="round" opacity="${hasAny ? 1 : 0.4}"/>
            </svg>`,
            lightning: `<svg viewBox="0 0 64 72" style="${glowFilter}">
                <path d="M36 4L16 40h12l-4 28 28-36h-12l4-28z" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <path d="M32 16L20 36h8l-2 18 18-22h-8l2-16z" fill="#FFF176" opacity="${hasAny ? 0.5 : 0.2}"/>
            </svg>`,
            sun: `<svg viewBox="0 0 64 64" style="${glowFilter}">
                <circle cx="32" cy="32" r="14" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                ${[0,45,90,135,180,225,270,315].map(angle => {
                    const rad = angle * Math.PI / 180;
                    const x1 = 32 + Math.cos(rad) * 20;
                    const y1 = 32 + Math.sin(rad) * 20;
                    const x2 = 32 + Math.cos(rad) * 28;
                    const y2 = 32 + Math.sin(rad) * 28;
                    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${baseColor}" stroke-width="4" stroke-linecap="round" opacity="${hasAny ? 0.8 : 0.3}"/>`;
                }).join('')}
            </svg>`,
            cat: `<svg viewBox="0 0 64 64" style="${glowFilter}">
                <path d="M12 20l8-12 6 10h22l6-10 8 12c2 16-4 28-16 32-12-4-18-16-16-32z" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <circle cx="24" cy="28" r="3" fill="#1a1a2e" opacity="${hasAny ? 0.9 : 0.4}"/>
                <circle cx="40" cy="28" r="3" fill="#1a1a2e" opacity="${hasAny ? 0.9 : 0.4}"/>
                <path d="M28 38c2 3 6 3 8 0" stroke="#1a1a2e" stroke-width="2" fill="none" opacity="${hasAny ? 0.7 : 0.3}"/>
            </svg>`,
            safe: `<svg viewBox="0 0 64 64" style="${glowFilter}">
                <rect x="6" y="8" width="52" height="48" rx="4" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <rect x="6" y="8" width="52" height="6" fill="#78909C" opacity="${hasAny ? 0.5 : 0.2}"/>
                <circle cx="32" cy="32" r="10" fill="#455A64" opacity="${hasAny ? 0.9 : 0.3}"/>
                <circle cx="32" cy="32" r="5" fill="${baseColor}" opacity="${hasAny ? 0.8 : 0.4}"/>
                <rect x="20" y="48" width="24" height="4" rx="2" fill="#455A64" opacity="${hasAny ? 0.7 : 0.3}"/>
            </svg>`,
            phoenix: `<svg viewBox="0 0 64 64" style="${glowFilter}">
                <path d="M32 56c-12-4-20-16-20-28 0-8 6-16 12-20 2 8 8 14 18 14 4 0 8-1 10-4 4 6 6 14 0 20-2 10-8 16-20 18z" fill="${baseColor}" opacity="${hasAny ? 1 : 0.5}"/>
                <path d="M32 12c2 4 2 8-2 12-2-6 0-10 2-12z" fill="#FF5722" opacity="${hasAny ? 0.6 : 0.2}"/>
            </svg>`
        };

        return svgs[trophyType] || svgs.cup;
    }

    _renderTrophyItem(quest, globalData) {
        const progress = globalData.progress[quest.id] || { current: 0, starClaimed: [false, false, false] };
        const starClaimed = progress.starClaimed || [false, false, false];
        const earnedStars = starClaimed.filter(Boolean).length;
        const available = this._isQuestGloballyAvailable(quest.id, globalData);
        const locked = !available;

        const tiers = quest.tiers || [];
        const current = progress.current || 0;
        const nextTierIdx = starClaimed.findIndex(s => !s);
        const nextTier = nextTierIdx >= 0 ? tiers[nextTierIdx] : null;
        const nextTarget = nextTier?.target || (tiers[2]?.target || 1);
        const progressPct = Math.min(100, (current / nextTarget) * 100);

        const starHtml = [0, 1, 2].map(i => `
            <span class="trophy-star ${starClaimed[i] ? 'earned' : ''}" data-tier="${i}">★</span>
        `).join('');

        const tooltipTiers = tiers.map((t, i) => `
            <div class="tooltip-tier ${starClaimed[i] ? 'earned' : ''}">
                <span class="tooltip-tier-star">${starClaimed[i] ? '★' : '☆'}</span>
                <span class="tooltip-tier-desc">${t.description}</span>
                <span class="tooltip-tier-reward">¥${t.reward?.money || 0}${t.reward?.reputation ? ` +${t.reward.reputation}声` : ''}</span>
            </div>
        `).join('');

        return `
            <div class="trophy-item ${locked ? 'locked' : ''} ${earnedStars === 3 ? 'maxed' : ''}" data-quest-id="${quest.id}">
                <div class="trophy-item-inner">
                    <div class="trophy-icon">
                        ${this._getTrophySvg(quest.trophy || 'cup', earnedStars)}
                    </div>
                    <div class="trophy-name">${locked ? '???' : quest.title}</div>
                    <div class="trophy-stars">
                        ${starHtml}
                    </div>
                </div>
                ${!locked && nextTier ? `<div class="trophy-progress"><div class="trophy-progress-fill" style="width:${progressPct}%"></div></div>` : ''}
                <div class="trophy-tooltip">
                    <div class="tooltip-title">${locked ? '???' : quest.title}</div>
                    ${!locked ? `
                        <div class="tooltip-tiers">
                            ${tooltipTiers}
                        </div>
                        ${nextTier ? `<div class="tooltip-progress">当前进度: ${current} / ${nextTarget}</div>` : ''}
                        ${earnedStars === 3 ? '<div style="color:#FFD740;font-size:12px;text-align:center;margin-top:6px;">★ 三星全满 · 完美达成 ★</div>' : ''}
                    ` : `<div class="tooltip-locked">完成前置成就后解锁</div>`}
                </div>
            </div>
        `;
    }

    // ===== 顾客图鉴 =====
    showCustomerCodex() {
        const modal = this.el['customer-codex-modal'];
        if (!modal) return;
        modal.style.display = 'flex';

        const encountered = this.game.globalEncountered || new Set();
        const allCustomers = typeof CUSTOMERS !== 'undefined' ? Object.values(CUSTOMERS) : [];
        const unlockedCount = allCustomers.filter(c => encountered.has(c.id)).length;

        const summaryEl = this.el['codex-summary'];
        if (summaryEl) {
            summaryEl.innerHTML = `<div class="codex-summary-text">已收集 <strong>${unlockedCount}</strong> / ${allCustomers.length} 位顾客 · 点击卡片查看详情</div>`;
        }

        const contentEl = this.el['codex-content'];
        if (!contentEl) return;

        contentEl.innerHTML = allCustomers.map(c => {
            const unlocked = encountered.has(c.id);
            if (unlocked) {
                const imgSrc = c.avatarUrl || c.imageUrl || '';
                const hasMeme = !!c.memeExplain;
                return `
                    <div class="codex-card unlocked ${hasMeme ? 'has-meme' : ''}" data-customer-id="${c.id}">
                        <div class="codex-card-img">
                            ${imgSrc ? `<img src="${imgSrc}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="codex-card-silhouette" style="display:none">${c.name.charAt(0)}</div>` : `<div class="codex-card-silhouette">${c.name.charAt(0)}</div>`}
                        </div>
                        <div class="codex-card-name">${c.name}</div>
                        <div class="codex-card-title">${c.title || ''}</div>
                        <div class="codex-card-desc">${c.description || ''}</div>
                        ${hasMeme ? '<div class="codex-card-hint">点击查看梗解释</div>' : ''}
                    </div>
                `;
            } else {
                return `
                    <div class="codex-card locked">
                        <div class="codex-card-img">
                            <div class="codex-card-silhouette">?</div>
                        </div>
                        <div class="codex-card-name">???</div>
                        <div class="codex-card-title">未遇到</div>
                    </div>
                `;
            }
        }).join('');

        // 绑定卡片点击事件
        contentEl.querySelectorAll('.codex-card.unlocked').forEach(card => {
            card.addEventListener('click', () => {
                const customerId = card.dataset.customerId;
                if (customerId) {
                    this.playSFX('click');
                    this.showCustomerDetail(customerId);
                }
            });
        });
    }

    hideCustomerCodex() {
        const modal = this.el['customer-codex-modal'];
        if (modal) modal.style.display = 'none';
    }

    showCustomerDetail(customerId) {
        const customer = typeof CUSTOMERS !== 'undefined' ? CUSTOMERS[customerId] : null;
        if (!customer) return;

        const modal = document.getElementById('codex-detail-modal');
        if (!modal) return;
        modal.style.display = 'flex';

        const contentEl = document.getElementById('codex-detail-content');
        if (!contentEl) return;

        const imgSrc = customer.avatarUrl || customer.imageUrl || '';
        const difficultyMap = { easy: '简单', medium: '中等', hard: '困难', boss: 'BOSS' };
        const difficultyText = difficultyMap[customer.difficulty] || '普通';

        let memeHtml = '';
        if (customer.memeExplain) {
            memeHtml = `
                <div class="codex-detail-meme">
                    <div class="codex-detail-meme-label">梗百科</div>
                    <div class="codex-detail-meme-source">来源：${customer.memeSource || '网络'}</div>
                    <div class="codex-detail-meme-explain">${customer.memeExplain}</div>
                </div>
            `;
        }

        contentEl.innerHTML = `
            <div class="codex-detail-header">
                <div class="codex-detail-avatar">
                    ${imgSrc ? `<img src="${imgSrc}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="codex-detail-avatar-fallback" style="display:none">${customer.name.charAt(0)}</div>` : `<div class="codex-detail-avatar-fallback">${customer.name.charAt(0)}</div>`}
                </div>
                <div class="codex-detail-info">
                    <div class="codex-detail-name">${customer.name}</div>
                    <div class="codex-detail-title">${customer.title || ''}</div>
                    <div class="codex-detail-desc">${customer.description || ''}</div>
                </div>
            </div>
            ${memeHtml}
            <div class="codex-detail-stats">
                <div class="codex-detail-stat">
                    <div class="codex-detail-stat-label">难度</div>
                    <div class="codex-detail-stat-value">${difficultyText}</div>
                </div>
                <div class="codex-detail-stat">
                    <div class="codex-detail-stat-label">多疑度</div>
                    <div class="codex-detail-stat-value">${Math.round((customer.suspicion || 0) * 100)}%</div>
                </div>
                <div class="codex-detail-stat">
                    <div class="codex-detail-stat-label">价格敏感</div>
                    <div class="codex-detail-stat-value">${Math.round((customer.priceSensitivity || 0) * 100)}%</div>
                </div>
            </div>
        `;
    }

    hideCustomerDetail() {
        const modal = document.getElementById('codex-detail-modal');
        if (modal) modal.style.display = 'none';
    }

    // ===== 分享战绩 =====
    showShare() {
        const modal = this.el['share-modal'];
        if (!modal) return;
        modal.style.display = 'flex';

        const summary = this._lastSummary;
        if (!summary) {
            this.el['share-content'].innerHTML = '<p style="color:#999;text-align:center">暂无可分享的战绩</p>';
            return;
        }

        const canvas = this._generateShareCanvas(summary);
        const claimed = this.game.shareRewardClaimed || false;

        this.el['share-content'].innerHTML = `
            <div class="share-canvas-wrapper"></div>
            <p class="share-tip">长按图片保存，或截图分享给好友</p>
            ${claimed ? '<div class="share-reward-claimed">分享奖励已领取</div>' : ''}
        `;
        const wrapper = this.el['share-content'].querySelector('.share-canvas-wrapper');
        if (wrapper && canvas) wrapper.appendChild(canvas);

        // 首次分享奖励
        if (!claimed) {
            this.game.shareRewardClaimed = true;
            this.game.money += 50;
            this.game.saveGame();
            this.showToast('分享奖励：¥50 已到账！', 'success');
        }
    }

    hideShare() {
        const modal = this.el['share-modal'];
        if (modal) modal.style.display = 'none';
    }

    _generateShareCanvas(summary) {
        const canvas = document.createElement('canvas');
        const W = 400, H = 560;
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // 背景
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, '#1a1a2e');
        grad.addColorStop(0.5, '#16213e');
        grad.addColorStop(1, '#0f3460');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // 标题
        ctx.fillStyle = '#FFD740';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('郝哥瓜摊 · 战绩', W / 2, 50);

        // 日期
        ctx.fillStyle = '#aaa';
        ctx.font = '14px sans-serif';
        const day = this.game.day - 1;
        const modeNames = { classic: '经典模式', story: '剧情模式', challenge: '挑战模式', endless: '无尽模式' };
        ctx.fillText(`${modeNames[this.game.gameMode] || ''} · 第 ${day} 天`, W / 2, 75);

        // 分割线
        ctx.strokeStyle = 'rgba(255,215,0,0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(40, 95);
        ctx.lineTo(W - 40, 95);
        ctx.stroke();

        // 评级
        if (summary.rating) {
            ctx.fillStyle = summary.rating.color || '#FFD740';
            ctx.font = 'bold 48px sans-serif';
            ctx.fillText(summary.rating.grade, W / 2, 150);
            ctx.fillStyle = '#ccc';
            ctx.font = '16px sans-serif';
            ctx.fillText(summary.rating.label || '', W / 2, 175);
        }

        // 统计数据
        const stats = [
            { label: '今日营收', value: `¥${Math.round(summary.revenue || 0)}`, color: '#4CAF50' },
            { label: '今日利润', value: `¥${Math.round(summary.profit || 0)}`, color: summary.profit >= 0 ? '#4CAF50' : '#EF5350' },
            { label: '服务顾客', value: `${summary.customers || 0} 人`, color: '#42A5F5' },
            { label: '顾客投诉', value: `${summary.complaints || 0} 次`, color: summary.complaints > 0 ? '#EF5350' : '#999' },
        ];
        if (summary.spoiled) {
            stats.push({ label: '损耗扔瓜', value: `${summary.spoiled} 个`, color: '#FF9800' });
        }

        let y = 210;
        stats.forEach(s => {
            ctx.fillStyle = '#888';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(s.label, 60, y);
            ctx.fillStyle = s.color;
            ctx.font = 'bold 20px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(s.value, W - 60, y);
            y += 40;
        });

        // 梗文案
        const memes = [
            '这瓜保熟吗？',
            '生意兴隆，财源广进！',
            '强哥来了都不怕',
            '生瓜蛋子？不存在的',
            '秤上没动手脚，真的'
        ];
        const meme = memes[Math.floor(Math.random() * memes.length)];
        ctx.fillStyle = 'rgba(255,215,0,0.6)';
        ctx.font = 'italic 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`"${meme}"`, W / 2, y + 30);

        // 底部
        ctx.fillStyle = '#555';
        ctx.font = '12px sans-serif';
        ctx.fillText('郝哥瓜摊 · 模拟经营', W / 2, H - 20);

        return canvas;
    }

    renderSummaryRestockSection() {
        const cost = this.game.getRestockCost();
        const canAfford = this.game.money >= cost;
        const inventoryHtml = Object.keys(WATERMELONS).map(key => {
            const melon = WATERMELONS[key];
            const count = this.game.inventory[key] || 0;
            return `<span class="restock-inv-item"><span class="melon-dot ${key === '8424' ? 'e8424' : key}"></span>${melon.name} ${count}</span>`;
        }).join('');
        return `
            <div class="summary-restock" id="summary-restock">
                <div class="summary-section-title">收摊进货</div>
                <div class="restock-inventory">${inventoryHtml}</div>
                <div class="restock-actions">
                    <button class="restock-btn-summary ${canAfford ? '' : 'disabled'}" id="btn-summary-restock" ${canAfford ? '' : 'disabled'}>
                        <span>进货补货</span>
                        <span class="restock-cost">-${this.formatMoney(cost)}</span>
                    </button>
                    <button class="restock-skip-btn" id="btn-summary-skip-restock">不进货</button>
                </div>
                <div class="restock-tip">${canAfford ? '明日客流未知，适量补货可降低缺货风险' : '资金不足，无法进货'}</div>
            </div>
        `;
    }

    bindSummaryRestockEvents() {
        const restockBtn = document.getElementById('btn-summary-restock');
        const skipBtn = document.getElementById('btn-summary-skip-restock');
        if (restockBtn) {
            restockBtn.addEventListener('click', () => this.handleSummaryRestock());
        }
        if (skipBtn) {
            skipBtn.addEventListener('click', () => this.handleSummarySkipRestock());
        }
    }

    handleSummaryRestock() {
        const result = this.game.restock();
        if (result.success) {
            this.playSFX('success');
            this.showToast(result.message, 'success');
            const section = document.getElementById('summary-restock');
            if (section) {
                section.innerHTML = `
                    <div class="summary-section-title">收摊进货</div>
                    <div class="restock-result success">${result.message}</div>
                    <div class="restock-tip">资金余额 ${this.formatMoney(this.game.money)}</div>
                `;
            }
            this.renderMelonStrip();
        } else {
            this.showToast(result.message, 'error');
        }
    }

    handleSummarySkipRestock() {
        const section = document.getElementById('summary-restock');
        if (section) {
            section.innerHTML = `
                <div class="summary-section-title">收摊进货</div>
                <div class="restock-result skip">你选择不进货，明日库存保持不变</div>
                <div class="restock-tip">资金余额 ${this.formatMoney(this.game.money)}</div>
            `;
        }
    }

    handleHuaqiangFailure() {
        // 尝试当天重试（所有模式通用）
        const result = this.game.retryDay();
        if (result.success) {
            this.showToast('强哥拆穿了你的把戏！好在还能重来，回到当天开始。', 'error');
            this.renderMelonStrip();
            this.updateUI();
            this.updateButtons();
            this.updatePhaseHint();
            this.applySceneBackground();
            this.applyWeatherEffects();
            this.renderQueue();
            this.setIdleState();
        } else {
            // 无快照（极少情况），直接游戏结束
            this.showGameOver();
        }
    }

    handleStoryRetry() {
        const result = this.game.retryDay();
        if (!result.success) {
            this.showToast(result.message, 'error');
            return;
        }
        this.showToast(result.message, 'info');
        // 重置当天场景
        this.renderMelonStrip();
        this.updateUI();
        this.updateButtons();
        this.updatePhaseHint();
        this.applySceneBackground();
        this.applyWeatherEffects();
        this.renderQueue();
        this.setIdleState();
    }

    hideDaySummary() {
        this.el['day-summary-modal'].style.display = 'none';
        this.popPause();
        if (this.game.gameOver) {
            this.showGameOver();
            return;
        }
        const summary = this._lastSummary;
        // 剧情模式重试当天
        if (summary?.storyRetry) {
            this.handleStoryRetry();
            return;
        }
        // 挑战模式：第二天显示挑战日介绍
        if (this.game.gameMode === 'challenge' && !summary?.challengeFailed) {
            const nextGoal = this.game.getCurrentChallengeGoal();
            if (nextGoal) {
                this.showChallengeDayIntro();
                return;
            }
        }
        // 用 summary 中记录的 chapterId 获取当天章节（day 已递增，getCurrentStoryChapter 会返回下一天或 null）
        let chapter = null;
        if (this.game.gameMode === 'story' && summary && summary.chapterId && typeof GAME_MODES !== 'undefined' && GAME_MODES.story && GAME_MODES.story.chapters) {
            chapter = GAME_MODES.story.chapters.find(c => c.id === summary.chapterId);
        }
        if (chapter && summary && summary.chapterGoals && !summary.storyFailed && chapter.outroDialog && chapter.outroDialog.length > 0) {
            this.playStoryDialog(chapter.outroDialog, () => {
                this.setIdleState();
            });
        } else {
            this.setIdleState();
        }
    }

    // ===== 独立进货弹窗 =====
    showRestockModal() {
        this._restockQuantities = {};
        this.renderRestockContent();
        this._updateRestockTotal();
        this.el['restock-modal'].style.display = 'flex';
        this._bindRestockEvents();
    }

    hideRestockModal() {
        this.el['restock-modal'].style.display = 'none';
        if (this._startAfterRestock) {
            this._startAfterRestock = false;
            this._doStartBusiness();
        } else {
            this.popPause();
            this.setIdleState();
        }
    }

    renderRestockContent() {
        const info = this.game.getAllMelonRestockInfo();
        const container = this.el['restock-content'];
        let html = '<div class="restock-grid">';
        for (const key in info) {
            const melon = info[key];
            const qty = this._restockQuantities[key] || 0;
            const cost = qty * melon.unitPrice;
            html += `
                <div class="restock-item" data-melon="${key}">
                    <div class="restock-item-icon" style="background:${melon.color}; box-shadow: inset 0 -4px 6px ${melon.stripeColor};">
                        <div class="melon-stripe" style="background:${melon.stripeColor};"></div>
                    </div>
                    <div class="restock-item-info">
                        <div class="restock-item-name">${melon.name}</div>
                        <div class="restock-item-stock">库存: <strong>${melon.current}</strong></div>
                        <div class="restock-item-price">¥${melon.unitPrice}/个</div>
                    </div>
                    <div class="restock-item-controls">
                        <button class="restock-qty-btn dec" data-melon="${key}">−</button>
                        <span class="restock-qty" id="restock-qty-${key}">${qty}</span>
                        <button class="restock-qty-btn inc" data-melon="${key}">+</button>
                    </div>
                    <div class="restock-item-cost">${cost > 0 ? '-' + this.formatMoney(cost) : ''}</div>
                </div>
            `;
        }
        html += '</div>';
        container.innerHTML = html;
    }

    _updateRestockTotal() {
        const info = this.game.getAllMelonRestockInfo();
        let total = 0;
        let hasAny = false;
        for (const key in this._restockQuantities) {
            const qty = this._restockQuantities[key] || 0;
            if (qty > 0) {
                hasAny = true;
                const unitPrice = info[key] ? info[key].unitPrice : this.game.getMelonUnitPrice(key);
                total += unitPrice * qty;
            }
        }
        this.el['restock-total'].textContent = `总计: ${this.formatMoney(total)}`;
        const canAfford = total <= this.game.money;
        const confirmBtn = this.el['btn-restock-confirm'];
        confirmBtn.disabled = !hasAny || !canAfford;
        confirmBtn.textContent = !canAfford && hasAny ? '资金不足' : '确认进货';
    }

    _bindRestockEvents() {
        // 加减按钮委托
        const content = this.el['restock-content'];
        content.onclick = (e) => {
            const btn = e.target.closest('.restock-qty-btn');
            if (!btn) return;
            const melon = btn.dataset.melon;
            if (!melon) return;
            const isInc = btn.classList.contains('inc');
            const current = this._restockQuantities[melon] || 0;
            const newQty = isInc ? current + 1 : Math.max(0, current - 1);
            this._restockQuantities[melon] = newQty;
            // 更新该行显示
            const qtyEl = document.getElementById(`restock-qty-${melon}`);
            if (qtyEl) qtyEl.textContent = newQty;
            const info = this.game.getAllMelonRestockInfo();
            if (info[melon]) {
                const cost = newQty * info[melon].unitPrice;
                const costEl = btn.closest('.restock-item')?.querySelector('.restock-item-cost');
                if (costEl) costEl.textContent = cost > 0 ? '-' + this.formatMoney(cost) : '';
            }
            this._updateRestockTotal();
        };

        // 一键进瓜
        this.el['btn-restock-all'].onclick = () => {
            const info = this.game.getAllMelonRestockInfo();
            for (const key in info) {
                this._restockQuantities[key] = info[key].need;
            }
            this.renderRestockContent();
            this._updateRestockTotal();
        };

        // 确认进货
        this.el['btn-restock-confirm'].onclick = () => {
            const restockMap = {};
            for (const key in this._restockQuantities) {
                if (this._restockQuantities[key] > 0) {
                    restockMap[key] = this._restockQuantities[key];
                }
            }
            const result = this.game.restockMelons(restockMap);
            if (result.success) {
                this.playSFX('success');
                this.showToast(result.message, 'success');
                this.renderMelonShelves();
                this.updateUI();
                this.hideRestockModal();
            } else {
                this.showToast(result.message, 'error');
            }
        };

        // 不进货
        this.el['btn-restock-skip'].onclick = () => {
            this.playSFX('click');
            this.hideRestockModal();
        };

        // 点击遮罩关闭
        this.el['restock-modal'].onclick = (e) => {
            if (e.target === this.el['restock-modal']) {
                this.hideRestockModal();
            }
        };
    }

    // ===== 待机状态 =====
    setIdleState() {
        this.hasCustomer = false;
        this.isHuaqiangMode = false;
        this.clearPatienceTimer();
        this.setActorIdle();

        this.setDialogueAvatar({ svgAvatar: 'player', name: '摊主', fallbackColor: 'linear-gradient(135deg, #EF6C00 0%, #FFCA28 100%)' });
        this.setDialogue('系统提示', getNarratorHint('idle'), true);
        this.el['dialogue-options'].innerHTML = '';
        this.el['order-content'].innerHTML = '<span class="order-empty">暂无订单</span>';
        this.renderQueuePreview();
        this.updateButtons();
        this.updatePhaseHint();
    }

    // ===== 按钮状态管理 =====
    updateButtons() {
        const phase = this.game.phase;
        const isBusiness = this.game.isBusinessOpen;
        const paused = this.game.paused;
        const inChengguan = phase === 'chengguan' || this.game.chengguanEvent;

        this.el['btn-start-sell'].disabled = isBusiness || paused;
        // 剧情模式：功能未解锁时禁用按钮
        const magnetUnlocked = this.game.isFeatureUnlocked('magnet');
        const hasMagnet = this.game.magnet > 0;
        const weighingPhases = phase === 'weighing' || phase === 'weighingMelon';
        this.el['btn-use-magnet'].disabled = !weighingPhases || this.game.magnetActive || paused || inChengguan || !magnetUnlocked || !hasMagnet;

        // 报价面板确认按钮
        const pricingConfirmBtn = this.el['btn-pricing-confirm'];
        if (pricingConfirmBtn) {
            pricingConfirmBtn.disabled = (phase !== 'weighingMelon' && phase !== 'pricing') || paused || inChengguan;
        }

        // 剧情模式未解锁功能时隐藏按钮
        this.el['btn-use-magnet'].style.opacity = magnetUnlocked ? '' : '0.3';
        this.el['btn-use-magnet'].style.pointerEvents = magnetUnlocked ? '' : 'none';
    }

    updatePhaseHint() {
        if (this.game.paused) {
            this.el['phase-hint'].textContent = '游戏暂停中';
            return;
        }
        const phase = this.game.phase;
        const hints = {
            'idle': this.game.isBusinessOpen ? '等待下一位顾客...' : '点击「开始营业」迎接顾客',
            'customerIncoming': '顾客正在走来...',
            'huaqiangIncoming': '强哥来了！小心应对！',
            'ordering': '顾客已点单，从瓜架选瓜即可',
            'huaqiangDialog': '与强哥对话中...',
            'huaqiangSelecting': '选择给强哥什么瓜',
            'weighing': '瓜已上秤！可使用吸铁石，然后确认交易',
            'chengguan': '城管来了！快点击「掩护」收拾摊位',
            'leaving': '顾客离开中...',
            'dayEnd': '今天的顾客都招待完了！正在自动收摊结算...',
            'gameOver': '游戏结束'
        };
        this.el['phase-hint'].textContent = hints[phase] || '';
    }

    // ===== UI更新 =====
    updateUI() {
        const status = this.game.getStatus();

        // 资金滚动动画
        const newMoney = status.money;
        const currentMoneyText = this.el['money'].textContent.replace('¥', '');
        const currentMoney = parseFloat(currentMoneyText);
        if (!isNaN(currentMoney) && Math.abs(newMoney - currentMoney) > 0.5 && !this._moneyRollRaf) {
            this.animateMoneyRoll(newMoney);
        } else if (isNaN(currentMoney) || this._moneyRollRaf) {
            // 初始加载或正在滚动中，直接设置（滚动动画会自动追到目标）
            if (this._moneyRollRaf) {
                this._moneyRollTarget = Math.max(this._moneyRollTarget, newMoney);
            } else {
                this.el['money'].textContent = `¥${newMoney.toFixed(0)}`;
            }
        }
        if (!this._moneyRollRaf && isNaN(currentMoney)) {
            this.el['money'].textContent = `¥${newMoney.toFixed(0)}`;
        }
        this.el['day'].textContent = status.day;
        this.el['magnet'].textContent = status.magnet;
        this.el['reputation'].textContent = status.reputation;

        const repLevel = status.reputationLevel;
        this.el['reputation-level'].textContent = repLevel.name;
        this.el['reputation-level'].style.color = repLevel.color;

        this.el['customer-count'].textContent = status.customersServed;
        this.el['max-customers'].textContent = status.maxCustomers;

        const progress = (status.customersServed / status.maxCustomers) * 100;
        this.el['progress-fill'].style.width = `${progress}%`;

        const weather = WEATHER_TYPES[status.weather];
        this.el['weather-name'].textContent = weather.name;
        this.el['weather-desc'].textContent = weather.description;
        this.updateWeatherIcon();

        const timePeriod = status.timePeriod;
        this.el['time-name'].textContent = timePeriod ? timePeriod.name : '早晨';

        this.renderAchievementTracker();
        this.updateChallengeGoalPanel();
        this.updateMelonStrip();
        this.renderMelonShelves();
        this.updateCustomerDemand();
        this.updateScaleDisplay();
        this.updateActionHint();
        this.updateButtons();
        this.updatePhaseHint();
        this.updateChallengeTimer();
        // 强制保持顾客画像可见（DOM重排后防御）
        this._ensureActorVisible();
    }

    // ===== 成就追踪面板 =====
    renderAchievementTracker() {
        const container = this.el['achievement-tracker-list'];
        if (!container || typeof QUESTS === 'undefined') return;

        const quests = this.game.getActiveQuests(4);
        if (quests.length === 0) {
            container.innerHTML = '<div class="achievement-empty">暂无进行中的成就</div>';
            return;
        }

        container.innerHTML = quests.map(q => {
            const progress = this.game.questProgress[q.id] || { current: 0 };
            const current = this._questDisplayProgress(q, progress.current);
            const target = this._questDisplayTarget(q);
            const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
            const icon = ICONS[q.icon] || ICONS.goal || '';
            return `
                <div class="achievement-item">
                    <div class="achievement-item-icon">${icon}</div>
                    <div class="achievement-item-info">
                        <div class="achievement-item-title">${q.title}</div>
                        <div class="achievement-item-progress">${current}/${target}</div>
                        <div class="achievement-progress"><div class="achievement-progress-fill" style="width:${pct}%"></div></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    _questDisplayProgress(quest, current) {
        const reqs = quest.requirements;
        if (reqs && reqs.some(r => r.type === 'reachReputation')) return current;
        if (reqs && reqs.some(r => r.type === 'earnMoneySingleDay' || r.type === 'earnMoney')) return current;
        return current;
    }

    _questDisplayTarget(quest) {
        if (quest.tiers && quest.tiers[0]) {
            return quest.tiers[0].target || 1;
        }
        const req = quest.requirements?.[0];
        if (!req) return 1;
        return req.target || 1;
    }

    // ===== 升级弹窗 =====
    showUpgrade() {
        this.pushPause();
        this.renderUpgradeList();
        this.el['upgrade-modal'].style.display = 'flex';
    }

    hideUpgrade() {
        this.el['upgrade-modal'].style.display = 'none';
        this.popPause();
    }

    renderUpgradeList(tab = 'stall') {
        const container = this.el['upgrade-list'];
        if (!container || typeof UPGRADES === 'undefined') return;
        container.innerHTML = '';

        // 顶部 Tab 切换
        const tabsBar = document.createElement('div');
        tabsBar.className = 'upgrade-tabs';
        tabsBar.innerHTML = `
            <button class="upgrade-tab ${tab === 'stall' ? 'active' : ''}" data-tab="stall">摊位升级</button>
            <button class="upgrade-tab ${tab === 'melons' ? 'active' : ''}" data-tab="melons">瓜种解锁</button>
        `;
        tabsBar.querySelectorAll('.upgrade-tab').forEach(t => {
            t.addEventListener('click', () => {
                this.playSFX('click');
                this.renderUpgradeList(t.dataset.tab);
            });
        });
        container.appendChild(tabsBar);

        const listWrap = document.createElement('div');
        listWrap.className = 'upgrade-list-items';

        for (const key in UPGRADES) {
            const upgrade = UPGRADES[key];
            const isMelonTab = upgrade.category === 'melons';
            if (tab === 'stall' && isMelonTab) continue;
            if (tab === 'melons' && !isMelonTab) continue;

            const level = this.game.upgrades[key] || 0;
            const maxed = level >= upgrade.maxLevel;
            const cost = this.game.getUpgradeCost(key);
            const canAfford = this.game.money >= cost;

            // 瓜种解锁前置检查
            let locked = false;
            let lockReason = '';
            if (upgrade.type === 'unlock' && upgrade.melonId) {
                const melon = WATERMELONS[upgrade.melonId];
                if (melon && melon.unlockDay && this.game.day < melon.unlockDay) {
                    locked = true;
                    lockReason = `第 ${melon.unlockDay} 天解锁`;
                }
            }

            const card = document.createElement('div');
            card.className = 'upgrade-card' + (maxed ? ' maxed' : '') + (locked ? ' locked' : '') + (isMelonTab ? ' melon-card' : '');

            // 瓜种解锁卡片用瓜图标
            let iconHtml = ICONS.upgrade;
            if (upgrade.melonId && WATERMELONS[upgrade.melonId]) {
                const m = WATERMELONS[upgrade.melonId];
                iconHtml = `<div class="melon-unlock-icon" style="background:${m.color};border-color:${m.stripeColor}"></div>`;
            }

            card.innerHTML = `
                <div class="upgrade-icon">${iconHtml}</div>
                <div class="upgrade-info">
                    <div class="upgrade-name">${upgrade.name}</div>
                    <div class="upgrade-desc">${upgrade.description}</div>
                    <div class="upgrade-level">${maxed ? '已解锁' : (locked ? lockReason : `等级 ${level}/${upgrade.maxLevel}`)}</div>
                </div>
                <div class="upgrade-buy">
                    <div class="upgrade-cost">${maxed ? '已解锁' : (locked ? '未开放' : '¥' + cost)}</div>
                    <button class="upgrade-btn" data-upgrade="${key}" ${maxed || !canAfford || locked ? 'disabled' : ''}>
                        ${maxed ? '已解锁' : (locked ? '锁定' : (isMelonTab ? '解锁' : '升级'))}
                    </button>
                </div>
            `;

            const btn = card.querySelector('.upgrade-btn');
            if (!maxed && !locked) {
                btn.addEventListener('click', () => this.handleBuyUpgrade(key));
            }
            listWrap.appendChild(card);
        }
        container.appendChild(listWrap);
    }

    handleBuyUpgrade(upgradeId) {
        const result = this.game.buyUpgrade(upgradeId);
        this.showToast(result.message, result.success ? 'success' : 'error');
        if (result.success) {
            this.renderUpgradeList();
            this.updateUI();
            const btn = this.el['btn-upgrade-hud']?.getBoundingClientRect();
            if (btn) {
                this.spawnParticles(btn.left + btn.width / 2, btn.top, 10, ['#FFD740', '#FF5252', '#69F0AE']);
            }
        }
    }

    // ===== 弹窗 =====
    showMenu() {
        this.pushPause();
        this.el['menu-modal'].style.display = 'flex';
    }

    hideMenu() {
        this.el['menu-modal'].style.display = 'none';
        this.popPause();
    }

    showInventory() {
        this.pushPause();
        this.renderInventory();
        this.el['inventory-modal'].style.display = 'flex';
    }

    hideInventory() {
        this.el['inventory-modal'].style.display = 'none';
        this.popPause();
    }

    renderInventory() {
        const container = this.el['inventory-items'];
        const inventory = this.game.getStatus().inventory;
        const unlockedMelons = this.game.getUnlockedMelons();
        container.innerHTML = '';

        for (const key in WATERMELONS) {
            // 只显示已解锁的瓜种
            if (!unlockedMelons.includes(key) && key !== 'raw') continue;

            const melon = WATERMELONS[key];
            const count = inventory[key] || 0;

            const div = document.createElement('div');
            div.className = 'inv-item';
            div.innerHTML = `
                <div class="inv-item-icon melon-sprite ${key === '8424' ? 'e8424' : key}" style="width:38px;height:38px;"></div>
                <div class="inv-item-info">
                    <div class="inv-item-name">${melon.name}</div>
                    <div class="inv-item-desc">${melon.description}</div>
                </div>
                <div class="inv-item-count">x${count}</div>
            `;
            container.appendChild(div);
        }
    }

    showGameOver() {
        // 避免在已经暂停的状态下重复 pushPause（例如从日结算弹窗跳转而来）
        if (this.pauseDepth === 0) {
            this.pushPause();
        }
        this.game.gameOver = true;
        this.game.phase = 'gameOver';
        this.clearPatienceTimer();
        this.stopChallengeTimerTick();

        this.shakeScreen();
        for (let i = 0; i < 30; i++) {
            setTimeout(() => {
                const x = Math.random() * window.innerWidth;
                const y = Math.random() * window.innerHeight * 0.7;
                this.spawnParticles(x, y, 3, ['#FF5252', '#EF5350', '#FF8A65', '#FFE66D']);
            }, i * 80);
        }

        const huaqiang = CUSTOMERS.huaqiang;
        const container = this.el['game-over-image'];
        container.innerHTML = '';
        container.style.position = 'relative';

        const renderFallback = () => {
            if (SVG_AVATARS && SVG_AVATARS['huaqiang']) {
                container.innerHTML = SVG_AVATARS['huaqiang'];
            } else {
                container.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:${huaqiang.fallbackColor || '#555'};color:rgba(255,255,255,0.9);font-size:52px;font-weight:bold;">${huaqiang.name?.charAt(0) || '?'}</div>`;
            }
        };
        renderFallback();

        const img = document.createElement('img');
        img.alt = huaqiang.name;
        img.className = 'game-over-img';
        img.onerror = () => { /* 保持 SVG 兜底 */ };
        img.onload = () => {
            container.appendChild(img);
            requestAnimationFrame(() => img.classList.add('loaded'));
        };
        if (huaqiang.imageUrl) {
            img.src = huaqiang.imageUrl;
            container.appendChild(img);
        }

        // 根据模式显示不同的结束标题与说明
        const titleEl = this.el['game-over-title'];
        const textEl = this.el['game-over-text'];
        if (this.game.storyVictory) {
            if (titleEl) titleEl.textContent = '剧情通关';
            if (textEl) textEl.textContent = '你凭实力与口碑证明了自己，瓜摊成了街坊信得过的招牌。';
        } else if (this.game.gameMode === 'story' && this.game.storyFailure) {
            if (titleEl) titleEl.textContent = '章节失败';
            if (textEl) textEl.textContent = '资金或声望不足，无法继续推进剧情。';
        } else if (this.game.gameMode === 'challenge') {
            if (this.game.challengeVictory) {
                if (titleEl) titleEl.textContent = '挑战通关！';
                if (textEl) textEl.textContent = '5天极限挑战全部达成！你是真正的瓜摊之王！';
            } else {
                if (titleEl) titleEl.textContent = '挑战失败';
                if (textEl) textEl.textContent = '未能在规定时间内达成当日硬指标，挑战结束。';
            }
        } else {
            if (titleEl) titleEl.textContent = '生意失败';
            if (textEl) textEl.textContent = '强哥翻了脸，这摊儿没法开了。';
        }

        this.el['game-over-stats'].innerHTML = `
            <div class="summary-stat"><span>存活天数</span><span class="value">${this.game.day} 天</span></div>
            <div class="summary-stat"><span>最终资金</span><span class="value">${this.formatMoney(this.game.money)}</span></div>
            <div class="summary-stat"><span>最终声望</span><span class="value">${this.game.reputation}</span></div>
        `;

        this.el['game-over-modal'].style.display = 'flex';
    }

    resetGame() {
        this.pauseDepth = 0;
        this.patienceRemaining = 0;
        this.game.resume();
        this.resumeAnimations();

        this.game.resetGame();
        this.el['game-over-modal'].style.display = 'none';
        this.el['menu-modal'].style.display = 'none';
        this.el['settings-modal'].style.display = 'none';
        this.el['inventory-modal'].style.display = 'none';
        this.el['day-summary-modal'].style.display = 'none';
        this.el['upgrade-modal'].style.display = 'none';
        this.el['chapter-intro-modal'] && (this.el['chapter-intro-modal'].style.display = 'none');
        this.stopChallengeTimerTick();
        this.el['plate-melon'].style.display = 'none';
        this.el['scale-weight'].textContent = '0.00';
        this.el['scale-price'].textContent = '¥0.00';
        this.el['magnet-light'].classList.remove('active');
        this.el['btn-use-magnet'].classList.remove('active');
        this.el['order-content'].innerHTML = '<span class="order-empty">暂无订单</span>';

        this.isHuaqiangMode = false;
        this.hasCustomer = false;

        this.renderMelonStrip();
        this.setIdleState();
        this.updateUI();
        this.showMainMenu();
        this.showGameNewsTicker(false);
        this.showToast('游戏已重置，请从菜单选择模式', 'success');
    }

    showMainMenu() {
        const menu = document.getElementById('main-menu');
        if (menu) {
            menu.classList.remove('hidden');
            // 重新触发动画
            menu.style.animation = 'none';
            menu.offsetHeight;
            menu.style.animation = '';
        }
        this.checkContinueSave();
        this.renderMenuOverview();
        this.renderModeLocks();
        this.renderModeBackgrounds();
    }

    backToMainMenu() {
        // 若已游戏结束，返回主菜单时重置状态，避免再次进入模式时仍弹出结算
        if (this.game.gameOver) {
            this.resetGame();
            return;
        }
        this.game.saveGame();
        this.hideMenu();
        this.hideSettings();
        this.hideInventory();
        this.hideUpgrade();
        // 直接隐藏结算弹窗，不走 hideDaySummary() 的进货流程
        this.el['day-summary-modal'].style.display = 'none';
        this.popPause();
        this.el['restock-modal'].style.display = 'none';
        this.hideChapterIntro();
        this.el['game-over-modal'] && (this.el['game-over-modal'].style.display = 'none');
        this.stopChallengeTimerTick();
        this.clearPatienceTimer();
        this.setIdleState();
        this.showMainMenu();
        this.showGameNewsTicker(false);
        this.showToast('游戏已自动保存', 'success');
    }

    showGameNewsTicker(show) {
        const ticker = this.el['game-news-ticker'];
        if (!ticker) return;
        ticker.classList.toggle('visible', !!show);
    }

    updateNewsTickerContent() {
        const track = this.el['news-ticker-track'];
        if (!track) return;
        const items = this.generateNewsItems();
        // 复制一份实现无缝滚动
        const html = items.map(text => `<span class="news-ticker-item">${text}</span>`).join('<span class="news-ticker-separator"></span>');
        track.innerHTML = html + '<span class="news-ticker-separator"></span>' + html;
    }

    generateNewsItems() {
        const items = [];
        const weather = WEATHER_TYPES[this.game.weather];
        if (weather) {
            items.push(`今日天气：${weather.name}，${weather.description}`);
        }
        // 市场波动
        const trends = this.game.marketTrends || {};
        const trendKeys = Object.keys(trends);
        if (trendKeys.length > 0) {
            trendKeys.forEach(key => {
                const melon = WATERMELONS[key];
                const t = trends[key];
                if (!melon) return;
                items.push(`${melon.name}批发价${t > 0 ? '上涨' : '下跌'} ${Math.abs(t * 100).toFixed(0)}%`);
            });
        } else {
            items.push('今日西瓜批发价保持平稳');
        }
        // 特殊事件预告
        const special = this.game.specialEvent;
        if (special && SPECIAL_EVENTS[special]) {
            items.push(`注意：${SPECIAL_EVENTS[special].name}顾客可能出现`);
        }
        // 城管提示
        if (this.game.todayCheatCount >= 2) {
            items.push('附近有人举报缺斤短两，城管可能正在赶来');
        } else if (weather && (this.game.weather === 'lightRain' || this.game.weather === 'heavyRain' || this.game.weather === 'thunderstorm')) {
            items.push('雨天城管巡查频率增加，注意合规经营');
        }
        // 剧情提示
        if (this.game.gameMode === 'story' && this.game.isStoryChapterDay()) {
            const chapter = this.game.getCurrentStoryChapter();
            if (chapter) {
                items.push(`章节「${chapter.name}」：${chapter.focus}`);
            }
        }
        // 挑战目标
        if (this.game.gameMode === 'challenge') {
            const config = this.game.getModeConfig();
            const goal = config.challengeGoals ? config.challengeGoals.find(g => g.day === this.game.day) : null;
            if (goal) {
                items.push(`挑战目标：资金 ¥${goal.targetMoney} / 声望 ${goal.targetReputation}`);
            }
        }
        if (items.length === 0) items.push('市场平静，祝你生意兴隆');
        return items;
    }

    showChapterIntro() {
        const chapter = this.game.getCurrentStoryChapter();
        if (!chapter) return false;
        const modal = this.el['chapter-intro-modal'];
        if (!modal) return false;
        this.el['chapter-intro-title'].textContent = `${chapter.name}`;
        this.el['chapter-intro-subtitle'].textContent = `第 ${this.game.day} 天 · ${chapter.focus}`;
        this.el['chapter-intro-content'].textContent = chapter.intro || '';
        const goalsEl = this.el['chapter-intro-goals'];
        if (goalsEl && chapter.goals) {
            goalsEl.innerHTML = chapter.goals.map(g => `
                <div class="chapter-intro-goal">
                    <span class="goal-dot"></span>
                    <span>${g.name}：${g.target}${g.unit}</span>
                </div>
            `).join('');
        }
        modal.style.display = 'flex';
        this.pushPause();
        return true;
    }

    hideChapterIntro() {
        const modal = this.el['chapter-intro-modal'];
        if (modal) modal.style.display = 'none';
        this.popPause();
    }

    handleChapterIntroOk() {
        this.hideChapterIntro();
        const chapter = this.game.getCurrentStoryChapter();
        if (chapter && chapter.introDialog && chapter.introDialog.length > 0) {
            this.playStoryDialog(chapter.introDialog, () => this.spawnCustomer());
        } else {
            this.spawnCustomer();
        }
    }

    // ===== 模式介绍弹窗（挑战/无尽通用） =====
    showModeIntro() {
        const modal = this.el['mode-intro-modal'];
        const panel = this.el['mode-intro-panel'];
        if (!modal || !panel) { this.setIdleState(); return; }
        const config = this.game.getModeConfig();
        if (!config) { this.setIdleState(); return; }

        // 重置主题类
        panel.classList.remove('mode-challenge', 'mode-endless');
        if (this.game.gameMode === 'challenge') {
            panel.classList.add('mode-challenge');
        } else if (this.game.gameMode === 'endless') {
            panel.classList.add('mode-endless');
        }

        if (config.introTitle) {
            this.el['mode-intro-title'].textContent = config.introTitle;
        }
        if (this.el['mode-intro-subtitle']) {
            this.el['mode-intro-subtitle'].textContent = config.name || '';
        }

        // 图标：挑战用星星，无尽用无限符号
        const iconEl = this.el['mode-intro-icon'];
        if (iconEl) {
            if (this.game.gameMode === 'endless') {
                iconEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18.178 8c-1.43 0-2.317.77-3.178 2-1.333 1.667-2.667 3-4 3s-2.667-1.333-4-3c-.861-1.23-1.748-2-3.178-2C2.459 8 1 9.459 1 11.5S2.459 15 3.822 15c1.43 0 2.317-.77 3.178-2 1.333-1.667 2.667-3 4-3s2.667 1.333 4 3c.861 1.23 1.748 2 3.178 2C21.541 15 23 13.541 23 11.5S21.541 8 20.178 8z"/></svg>';
            } else {
                iconEl.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
            }
        }

        const rulesEl = this.el['mode-intro-rules'];
        if (rulesEl && config.introRules && config.introRules.length > 0) {
            rulesEl.innerHTML = config.introRules.map((rule, i) => `
                <div class="mode-intro-rule">
                    <span class="rule-num">${i + 1}</span>
                    <span class="rule-text">${rule}</span>
                </div>
            `).join('');
        }

        // 底部文字 + 按钮文字
        const footerEl = this.el['mode-intro-footer-text'];
        const btnEl = this.el['btn-mode-intro-ok'];
        if (this.game.gameMode === 'endless') {
            if (footerEl) footerEl.querySelector('span').textContent = '看看你能把瓜摊开多少天！';
            if (btnEl) btnEl.textContent = '开始摆摊';
        } else {
            if (footerEl) footerEl.querySelector('span').textContent = '完成全部挑战，证明你是真正的瓜摊之王！';
            if (btnEl) btnEl.textContent = '开始挑战';
        }

        modal.style.display = 'flex';
        this.pushPause();
    }

    hideModeIntro() {
        const modal = this.el['mode-intro-modal'];
        if (modal) modal.style.display = 'none';
        this.popPause();
    }

    handleModeIntroOk() {
        this.hideModeIntro();
        if (this.game.gameMode === 'challenge') {
            // 显示当天挑战目标弹窗
            this.showChallengeDayIntro();
        } else {
            // 无尽模式直接开始
            this.startBusiness();
        }
    }

    showChallengeDayIntro() {
        const goal = this.game.getCurrentChallengeGoal();
        if (!goal) { this.startBusiness(); return; }
        const modal = this.el['chapter-intro-modal'];
        if (!modal) { this.startBusiness(); return; }

        // 复用章节介绍弹窗，改成挑战风格
        this.el['chapter-intro-title'].textContent = `第${this.game.day}关 · ${goal.theme || '挑战'}`;
        this.el['chapter-intro-subtitle'].textContent = `挑战模式 · ${this.game.day}/${this.game.getChallengeTotalDays()}`;
        this.el['chapter-intro-content'].textContent = goal.desc || '';
        const goalsEl = this.el['chapter-intro-goals'];
        if (goalsEl) {
            goalsEl.innerHTML = `
                <div class="chapter-intro-goal">
                    <span class="goal-dot"></span>
                    <span>资金目标：¥${goal.targetMoney}</span>
                </div>
                <div class="chapter-intro-goal">
                    <span class="goal-dot"></span>
                    <span>声望目标：${goal.targetReputation}</span>
                </div>
                <div class="chapter-intro-goal">
                    <span class="goal-dot"></span>
                    <span>限时5分钟，时间到自动收摊</span>
                </div>
            `;
        }
        // 为挑战模式添加特殊样式类
        modal.classList.add('challenge-style');
        modal.style.display = 'flex';
        this.pushPause();
    }

    hideChallengeDayIntro() {
        const modal = this.el['chapter-intro-modal'];
        if (modal) {
            modal.style.display = 'none';
            modal.classList.remove('challenge-style');
        }
        this.popPause();
    }

    handleChallengeDayIntroOk() {
        this.hideChallengeDayIntro();
        this.startBusiness();
    }

    updateChallengeGoalPanel() {
        if (this.game.gameMode !== 'challenge') {
            if (this.el['challenge-goal-panel']) {
                this.el['challenge-goal-panel'].style.display = 'none';
            }
            if (this.el['achievement-tracker']) {
                this.el['achievement-tracker'].style.display = '';
            }
            return;
        }
        // 隐藏成就面板，显示挑战目标面板
        if (this.el['achievement-tracker']) {
            this.el['achievement-tracker'].style.display = 'none';
        }
        const panel = this.el['challenge-goal-panel'];
        if (!panel) return;
        panel.style.display = 'block';

        const goal = this.game.getCurrentChallengeGoal();
        if (!goal) return;

        const check = this.game.checkChallengeGoals();

        this.el['challenge-goal-title'].textContent = `第${this.game.day}关 · ${goal.theme || '挑战'}`;
        this.el['challenge-goal-desc'].textContent = goal.desc || '';

        // 资金进度
        this.el['cg-money-value'].textContent = `¥${Math.floor(this.game.money)} / ¥${goal.targetMoney}`;
        this.el['cg-money-bar'].style.width = `${check.moneyProgress * 100}%`;
        if (check.money) {
            this.el['cg-money-bar'].classList.add('achieved');
        } else {
            this.el['cg-money-bar'].classList.remove('achieved');
        }

        // 声望进度
        this.el['cg-rep-value'].textContent = `${this.game.reputation} / ${goal.targetReputation}`;
        this.el['cg-rep-bar'].style.width = `${check.reputationProgress * 100}%`;
        if (check.reputation) {
            this.el['cg-rep-bar'].classList.add('achieved');
        } else {
            this.el['cg-rep-bar'].classList.remove('achieved');
        }

        this.el['cg-current-day'].textContent = this.game.day;
        this.el['cg-total-days'].textContent = this.game.getChallengeTotalDays();

        // 检测目标首次达成，播放提示
        if (check.money && !this.game._challengeMoneyAchieved) {
            this.game._challengeMoneyAchieved = true;
            this.showToast('资金目标已达成！', 'success');
        }
        if (check.reputation && !this.game._challengeReputationAchieved) {
            this.game._challengeReputationAchieved = true;
            this.showToast('声望目标已达成！', 'success');
        }
        if (check.all) {
            panel.classList.add('all-achieved');
        } else {
            panel.classList.remove('all-achieved');
        }
    }

    // ===== 跟随式引导教程 =====
    hasSeenTutorial() {
        try {
            return localStorage.getItem('gualtan_tutorial_seen') === '1';
        } catch (e) { return false; }
    }

    markTutorialSeen() {
        try { localStorage.setItem('gualtan_tutorial_seen', '1'); } catch (e) {}
    }

    hasSeenWallGuide() {
        try {
            return localStorage.getItem('gualtan_wall_guide_seen') === '1';
        } catch (e) { return false; }
    }

    markWallGuideSeen() {
        try { localStorage.setItem('gualtan_wall_guide_seen', '1'); } catch (e) {}
    }

    // 引导步骤定义
    // type: 'wait' = 等待游戏事件自动推进, 'next' = 点击"知道了"推进
    getGuideSteps() {
        return [
            {
                target: 'stall-sign',
                icon: '👋',
                title: '欢迎来到郝哥瓜摊！',
                text: '你的目标：摆摊卖瓜赚钱，提升声望，把瓜摊越做越大。共有<strong>经典、剧情、挑战、无尽</strong>四种模式可选。',
                position: 'bottom',
                type: 'next'
            },
            {
                target: 'money',
                icon: '📊',
                title: '顶部状态栏 — 资金与声望',
                text: '左上角显示当前<strong>资金（¥）</strong>和<strong>声望等级</strong>。资金不足无法进货，声望归零游戏结束。成功交易可提升声望。',
                position: 'bottom',
                type: 'next'
            },
            {
                target: 'weather-name',
                icon: '🌤️',
                title: '顶部状态栏 — 天数、天气、时段',
                text: '右上角显示当前<strong>天数</strong>和<strong>天气</strong>。天气影响客流、耐心和价格（如烈日涨价+15%、雨天客流减少）。时段从早到晚自动变化。',
                position: 'bottom',
                type: 'next'
            },
            {
                target: 'melon-slots',
                icon: '🍉',
                title: '底部瓜架 — 选瓜与库存',
                text: '底部是瓜架，显示<strong>7种西瓜</strong>。每种瓜有成本价、建议售价和当前库存。点击瓜即可拿起来放到秤上。库存不足时需要进货补充。',
                position: 'top',
                type: 'next'
            },
            {
                target: 'scale-area',
                icon: '⚖️',
                title: '中间摊位 — 称重与报价',
                text: '把瓜放到秤上后，显示屏会显示<strong>瓜的重量</strong>和<strong>建议价格</strong>。点击秤上的屏幕可以弹出数字键盘，手动输入报价。瓜上秤1.5秒后自动确认交易。',
                position: 'top',
                type: 'next'
            },
            {
                target: 'patience-bar',
                icon: '⏳',
                title: '顾客系统 — 耐心条与排队',
                text: '每位顾客有<strong>20秒耐心条</strong>（绿色→橙色→红色），归零则不满离去并扣声望。左上角<strong>排队头像</strong>预览即将到来的顾客，与实际顺序一致。左下角对话框显示顾客对话和需求。',
                position: 'bottom',
                type: 'next'
            },
            {
                target: 'btn-use-magnet',
                icon: '🧲',
                title: '吸铁石工具',
                text: '称重时点击此按钮可作弊：重量显示+30%、价格额外+15%！但顾客有概率发现。初始<strong>3个</strong>，每用一次消耗1个，每日自动补充。升级「吸铁石渠道」可获得更多。使用后按钮变红。',
                position: 'top',
                type: 'next'
            },
            {
                target: 'btn-upgrade-hud',
                icon: '📈',
                title: '摊位升级',
                text: '点击右上角升级按钮打开升级面板。分为<strong>摊位升级</strong>（吸铁石渠道、扩音喇叭、金字招牌、街头眼线、人情关系、应急手速、营业执照）和<strong>瓜种解锁</strong>（麒麟瓜、特小凤、8424、无子西瓜）。',
                position: 'bottom',
                type: 'next'
            },
            {
                target: 'achievement-tracker',
                icon: '🏆',
                title: '成就面板',
                text: '左侧显示<strong>当前追踪的成就</strong>进度，完成可获得金钱和声望奖励。点击展开按钮可打开<strong>成就墙</strong>，查看全部成就的奖杯与星级完成度。',
                position: 'right',
                type: 'next'
            },
            {
                target: 'chengguan-warning-bar',
                icon: '🚨',
                title: '城管事件',
                text: '城管会随机突查！顶部出现<strong>红蓝警告条</strong>和倒计时时，若有违规操作（吸铁石/生瓜），需在倒计时结束前点击「<strong>掩护</strong>」按钮隐藏证据。被抓获3次将强制游戏结束。升级「街头眼线」可延长预警时间。',
                position: 'bottom',
                type: 'next'
            },
            {
                target: 'btn-menu',
                icon: '☰',
                title: '游戏菜单',
                text: '点击右上角菜单按钮可打开游戏菜单，包含：<strong>继续游戏</strong>、<strong>库存明细</strong>（查看各瓜种库存）、<strong>摊位升级</strong>、<strong>设置</strong>（BGM/音效/浮动数字）、<strong>返回主菜单</strong>（自动存档）、<strong>查看教程</strong>、<strong>重新开始</strong>（清除存档重置）。',
                position: 'bottom',
                type: 'next'
            },
            {
                target: null,
                icon: '📦',
                title: '每日结算与进货',
                text: '每天服务完所有顾客后会自动弹出<strong>结算面板</strong>，显示当日利润、目标达成情况。关闭结算后会弹出<strong>进货面板</strong>，可按单个瓜种加减进货数量，也可以用一键进货补满库存，或选择不进货跳过。',
                position: null,
                type: 'next'
            },
            {
                target: 'btn-start-sell',
                icon: '🎯',
                title: '开始营业！',
                text: '以上是全部功能介绍。还有疑问可随时通过菜单中的「<strong>查看教程</strong>」重新学习。现在点击「<strong>知道了</strong>」结束教程，然后点击「<strong>开始营业</strong>」迎接第一位顾客吧！',
                position: 'top',
                type: 'next'
            }
        ];
    }

    showTutorial() {
        this._guideStepIndex = 0;
        this._guideActive = true;
        this._guideMode = 'main';
        this.pushPause();
        this.el['guide-overlay'].style.display = 'block';
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                this._guideStep();
            });
        });
    }

    showAchievementWallGuide() {
        this._guideStepIndex = 0;
        this._guideActive = true;
        this._guideMode = 'wall';
        this.pushPause();
        this.el['guide-overlay'].style.display = 'block';
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                this._guideStep();
            });
        });
    }

    getAchievementWallGuideSteps() {
        return [
            {
                icon: '🏆',
                title: '欢迎来到成就墙',
                text: '这里展示你在经营过程中获得的所有成就奖杯，记录你的成长历程。',
                type: 'next'
            },
            {
                target: 'achievement-wall-summary',
                icon: '⭐',
                title: '成就进度',
                text: '顶部显示你已获得的星星总数和已解锁的成就数量，随时查看你的完成度。',
                type: 'next'
            },
            {
                icon: '👆',
                title: '点击查看详情',
                text: '点击任意奖杯，可以查看该成就的名称、各等级目标和奖励内容。',
                type: 'next'
            },
            {
                icon: '★',
                title: '三星评级',
                text: '每个成就有三颗星（铜/银/金），完成更高难度的目标可以点亮更多星星。',
                type: 'next'
            },
            {
                icon: '🎯',
                title: '三层置物架',
                text: '奖杯按类型放在上、中、下三层架子上。继续游戏，完成各种挑战来填满你的成就墙吧！',
                type: 'next'
            }
        ];
    }

    hideTutorial() {
        this._guideActive = false;
        this.el['guide-overlay'].style.display = 'none';
        if (this._guidePollTimer) {
            clearInterval(this._guidePollTimer);
            this._guidePollTimer = null;
        }
    }

    _guideStep() {
        if (!this._guideActive) return;
        const steps = this._guideMode === 'wall' ? this.getAchievementWallGuideSteps() : this.getGuideSteps();
        if (this._guideStepIndex >= steps.length) {
            this._finishGuide();
            return;
        }
        const step = steps[this._guideStepIndex];

        this.el['guide-bubble-icon'].textContent = step.icon || '';
        this.el['guide-bubble-title'].textContent = step.title || '';
        this.el['guide-bubble-text'].innerHTML = step.text || '';

        // 第一步需要淡入效果，后续步骤保持可见平滑滑移位置
        const isFirstStep = this._guideStepIndex === 0;
        if (isFirstStep) {
            this.el['guide-bubble'].classList.remove('fade-in');
            void this.el['guide-bubble'].offsetWidth;
            this._positionGuide(step);
            this.el['guide-bubble'].classList.add('fade-in');
        } else {
            // 后续步骤：直接更新位置，CSS transition 自动动画
            this._positionGuide(step);
        }

        if (this._guidePollTimer) {
            clearInterval(this._guidePollTimer);
            this._guidePollTimer = null;
        }
        if (step.type === 'wait' && step.check) {
            this._guidePollTimer = setInterval(() => {
                if (!this._guideActive) {
                    clearInterval(this._guidePollTimer);
                    return;
                }
                if (step.check()) {
                    clearInterval(this._guidePollTimer);
                    this._guidePollTimer = null;
                    setTimeout(() => this._guideNext(), 500);
                }
            }, 200);
        }
    }

    _positionGuide(step) {
        const hole = this.el['guide-hole'];
        const bubble = this.el['guide-bubble'];
        const arrow = this.el['guide-bubble-arrow'];

        arrow.className = 'guide-bubble-arrow';

        if (!step.target) {
            hole.style.display = 'none';
            arrow.classList.add('hidden');
            bubble.style.left = '50%';
            bubble.style.top = '50%';
            bubble.style.transform = 'translate(-50%, -50%)';
            return;
        }

        const targetEl = this.el[step.target];
        if (!targetEl) {
            hole.style.display = 'none';
            arrow.classList.add('hidden');
            bubble.style.left = '50%';
            bubble.style.top = '50%';
            bubble.style.transform = 'translate(-50%, -50%)';
            return;
        }

        const isHidden = targetEl.offsetParent === null 
            || targetEl.style.display === 'none'
            || getComputedStyle(targetEl).display === 'none';

        if (isHidden) {
            hole.style.display = 'none';
            arrow.classList.add('hidden');
            bubble.style.left = '50%';
            bubble.style.top = '50%';
            bubble.style.transform = 'translate(-50%, -50%)';
            return;
        }

        const rect = targetEl.getBoundingClientRect();
        const padding = 10;

        hole.style.display = 'block';
        hole.classList.add('highlighted');
        hole.style.left = (rect.left - padding) + 'px';
        hole.style.top = (rect.top - padding) + 'px';
        hole.style.width = (rect.width + padding * 2) + 'px';
        hole.style.height = (rect.height + padding * 2) + 'px';

        bubble.style.transform = 'none';
        bubble.style.left = '0px';
        bubble.style.top = '0px';

        const bw = bubble.offsetWidth;
        const bh = bubble.offsetHeight;
        const gap = 16;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const margin = 16;

        let bubbleLeft, bubbleTop;
        let arrowClass = '';
        let arrowAlign = 'center';

        const tryPosition = (pos) => {
            let left, top, arrowDir, align = 'center';

            switch (pos) {
                case 'top':
                    left = rect.left + rect.width / 2 - bw / 2;
                    top = rect.top - bh - gap;
                    arrowDir = 'bottom';
                    break;
                case 'bottom':
                    left = rect.left + rect.width / 2 - bw / 2;
                    top = rect.bottom + gap;
                    arrowDir = 'top';
                    break;
                case 'left':
                    left = rect.left - bw - gap;
                    top = rect.top + rect.height / 2 - bh / 2;
                    arrowDir = 'right';
                    break;
                case 'right':
                    left = rect.right + gap;
                    top = rect.top + rect.height / 2 - bh / 2;
                    arrowDir = 'left';
                    break;
                default:
                    left = rect.left + rect.width / 2 - bw / 2;
                    top = rect.bottom + gap;
                    arrowDir = 'top';
            }

            const fitsHorizontal = left >= margin && left + bw <= vw - margin;
            const fitsVertical = top >= margin && top + bh <= vh - margin;

            return { left, top, arrowDir, align, fitsHorizontal, fitsVertical };
        };

        const positions = [step.position || 'bottom', 'bottom', 'top', 'right', 'left'];
        let best = null;

        for (const pos of positions) {
            const result = tryPosition(pos);
            if (result.fitsHorizontal && result.fitsVertical) {
                best = result;
                break;
            }
            if (!best) best = result;
        }

        if (!best) best = tryPosition('bottom');

        bubbleLeft = best.left;
        bubbleTop = best.top;
        arrowClass = best.arrowDir;

        if (bubbleLeft < margin) {
            arrowAlign = 'left';
            const arrowOffset = Math.min(rect.width / 2, 40);
            bubbleLeft = margin;
        }
        if (bubbleLeft + bw > vw - margin) {
            arrowAlign = 'right';
            const arrowOffset = Math.min(rect.width / 2, 40);
            bubbleLeft = vw - bw - margin;
        }

        if (bubbleTop < margin) {
            bubbleTop = margin;
        }
        if (bubbleTop + bh > vh - margin) {
            bubbleTop = vh - bh - margin;
        }

        bubble.style.left = Math.round(bubbleLeft) + 'px';
        bubble.style.top = Math.round(bubbleTop) + 'px';

        if (arrowClass && arrowClass !== 'hidden') {
            arrow.classList.add(arrowClass);
            if (arrowClass === 'top' || arrowClass === 'bottom') {
                if (arrowAlign === 'left') {
                    arrow.style.left = '30px';
                    arrow.style.right = 'auto';
                    arrow.style.marginLeft = '0';
                } else if (arrowAlign === 'right') {
                    arrow.style.right = '30px';
                    arrow.style.left = 'auto';
                    arrow.style.marginLeft = '0';
                } else {
                    arrow.style.left = '50%';
                    arrow.style.right = 'auto';
                    arrow.style.marginLeft = '-7px';
                }
            }
        } else {
            arrow.classList.add('hidden');
        }
    }

    _guideNext() {
        if (!this._guideActive) return;
        this._guideStepIndex++;
        this.playSFX('click');
        this._guideStep();
    }

    _guideSkip() {
        this._finishGuide();
    }

    _finishGuide() {
        this.hideTutorial();
        if (this._guideMode === 'wall') {
            this.markWallGuideSeen();
        } else {
            this.markTutorialSeen();
        }
        this._guideMode = null;
        this.popPause();
        this.playSFX('click');
    }

    playStoryDialog(dialogs, onComplete) {
        if (!dialogs || dialogs.length === 0) {
            if (onComplete) onComplete();
            return;
        }
        this.pushPause();
        let index = 0;
        const next = () => {
            if (index >= dialogs.length) {
                this.popPause();
                if (onComplete) onComplete();
                return;
            }
            const d = dialogs[index++];
            this.setDialogue(d.speaker, d.text, true);
            this.el['dialogue-options'].innerHTML = `
                <button class="dialogue-option-btn" id="btn-story-dialog-next">继续</button>
            `;
            const btn = document.getElementById('btn-story-dialog-next');
            if (btn) {
                btn.addEventListener('click', () => { this.playSFX('click'); next(); });
            }
        };
        next();
    }

    startChallengeTimerTick() {
        this.stopChallengeTimerTick();
        if (this.game.gameMode !== 'challenge') return;
        this.updateChallengeTimer();
        this._challengeTimerInterval = setInterval(() => this.updateChallengeTimer(), 1000);
    }

    stopChallengeTimerTick() {
        if (this._challengeTimerInterval) {
            clearInterval(this._challengeTimerInterval);
            this._challengeTimerInterval = null;
        }
        const badge = this.el['challenge-timer-badge'];
        if (badge) badge.style.display = 'none';
    }

    updateChallengeTimer() {
        const badge = this.el['challenge-timer-badge'];
        const valueEl = this.el['challenge-timer-value'];
        if (!badge || !valueEl) return;
        if (this.game.gameMode !== 'challenge' || !this.game.isBusinessOpen || this.game.paused || this.game.phase === 'dayEnd' || this.game.phase === 'gameOver') {
            if (this.game.paused && this.game.gameMode === 'challenge' && this.game.isBusinessOpen) {
                badge.style.display = 'flex';
                return;
            }
            badge.style.display = 'none';
            return;
        }
        const left = this.game.getChallengeTimeLeft();
        const min = Math.floor(left / 60).toString().padStart(2, '0');
        const sec = (left % 60).toString().padStart(2, '0');
        valueEl.textContent = `${min}:${sec}`;
        badge.style.display = 'flex';
        // 时间紧迫时变红
        if (left <= 30) {
            valueEl.style.color = '#FF5252';
            badge.classList.add('urgent');
        } else {
            valueEl.style.color = '';
            badge.classList.remove('urgent');
        }
        // 超时自动收摊
        if (left <= 0 && this.game.checkChallengeTimeout()) {
            this.stopChallengeTimerTick();
            this.showToast('挑战时间到！', 'warning');
            this.runWhenResumed(() => this.endDay(), 600);
        }
    }

    renderModeLocks() {
        if (typeof GAME_MODES === 'undefined') return;
        document.querySelectorAll('.mode-card').forEach(card => {
            const mode = card.dataset.mode;
            const unlocked = this.isModeUnlocked(mode);
            card.classList.toggle('locked', !unlocked);
            if (!unlocked) {
                const config = GAME_MODES[mode];
                const req = config?.unlockRequirement;
                let lockText = '未解锁';
                if (req?.type === 'modeDay' && req.mode) {
                    lockText = `${GAME_MODES[req.mode]?.name || req.mode}第 ${req.value} 天解锁`;
                } else if (req?.type === 'classicDay') {
                    lockText = `经典模式第 ${req.value} 天解锁`;
                } else if (req?.type === 'day') {
                    lockText = `第 ${req.value} 天解锁`;
                }
                if (!card.querySelector('.mode-lock-overlay')) {
                    const overlay = document.createElement('div');
                    overlay.className = 'mode-lock-overlay';
                    overlay.innerHTML = `
                        <span class="lock-icon"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg></span>
                        <span class="lock-text">${lockText}</span>
                    `;
                    card.appendChild(overlay);
                } else {
                    const text = card.querySelector('.lock-text');
                    if (text) text.textContent = lockText;
                }
            } else {
                const overlay = card.querySelector('.mode-lock-overlay');
                if (overlay) overlay.remove();
            }
        });
    }

    renderModeBackgrounds() {
        const mk = (typeof makeImage === 'function') ? makeImage : (prompt, size = 'landscape_16_9') => {
            const ep = typeof IMAGE_ENDPOINT !== 'undefined' ? IMAGE_ENDPOINT : 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image';
            return `${ep}?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;
        };
        const images = {
            classic: mk('Premium mobile game menu card art, sunny Chinese 1990s summer town market, wooden watermelon stall with red and white striped awning, piles of fresh green watermelons, happy customers, warm golden sunlight, Cooking Fever art style, rich saturated colors, detailed polished cartoon illustration, no text no watermark', 'landscape_16_9'),
            story: mk('Premium mobile game menu card art, dramatic Chinese 1990s market street at sunset, mysterious man in black leather jacket silhouette standing before watermelon stall, tense cinematic atmosphere, warm orange and red lighting, Cooking Fever art style, rich saturated colors, detailed polished cartoon illustration, no text no watermark', 'landscape_16_9'),
            challenge: mk('Premium mobile game menu card art, intense Chinese 1990s market competition, watermelon stall with ticking hourglass and rising price charts, fast-paced energy, bright dramatic lighting, Cooking Fever art style, rich saturated colors, detailed polished cartoon illustration, no text no watermark', 'landscape_16_9'),
            endless: mk('Premium mobile game menu card art, endless Chinese 1990s market street stretching into golden horizon, watermelon stalls repeating into distance, sunset sky, infinite road, nostalgic epic atmosphere, Cooking Fever art style, rich saturated colors, detailed polished cartoon illustration, no text no watermark', 'landscape_16_9')
        };
        document.querySelectorAll('.mode-card').forEach(card => {
            const mode = card.dataset.mode;
            const bg = card.querySelector('.mode-card-bg');
            if (!bg || !images[mode]) return;
            const img = new Image();
            img.src = images[mode];
            img.onload = () => {
                bg.style.backgroundImage = `url('${images[mode]}')`;
                bg.classList.add('loaded');
            };
            img.onerror = () => {
                bg.style.display = 'none';
            };
        });
    }

    // ===== 对话（带打字机效果）=====
    setDialogue(speaker, text, instant = false) {
        const speakerEl = this.el['dialogue-speaker'];
        const textEl = this.el['dialogue-text'];
        const avatarContainer = this.el['dialogue-avatar'];
        if (!speakerEl || !textEl) return;

        // 系统对话（旁白/摊主）时重置头像，避免显示上一位顾客头像
        if (avatarContainer && (speaker === '旁白' || speaker === '摊主')) {
            avatarContainer.innerHTML = '';
            avatarContainer.classList.remove('dialogue-avatar-loading');
        }

        speakerEl.textContent = speaker || '';
        textEl.textContent = '';

        if (this._typingTimer) {
            clearInterval(this._typingTimer);
            this._typingTimer = null;
        }

        const content = text || '';

        // 自适应字号：长文本自动缩小，避免溢出
        const len = content.length;
        let fontSize = 15;
        if (len > 100) fontSize = 14;
        if (len > 160) fontSize = 13;
        if (len > 240) fontSize = 12;
        if (len > 350) fontSize = 11;
        textEl.style.fontSize = fontSize + 'px';
        textEl.style.lineHeight = (fontSize < 13) ? '1.4' : '1.5';

        if (!content || instant) {
            textEl.textContent = content;
            textEl.classList.remove('typing');
            return;
        }

        textEl.classList.add('typing');
        let i = 0;
        const baseDelay = 45;
        const typeNext = () => {
            if (i >= content.length) {
                clearInterval(this._typingTimer);
                this._typingTimer = null;
                textEl.classList.remove('typing');
                textEl.textContent = content;
                return;
            }
            textEl.textContent = content.slice(0, i + 1);
            i++;
        };
        this._typingTimer = setInterval(typeNext, baseDelay);
    }

    setDialogueAvatar(customer) {
        const avatarContainer = this.el['dialogue-avatar'];
        if (!avatarContainer) return;
        avatarContainer.innerHTML = '';
        avatarContainer.style.position = 'relative';
        avatarContainer.classList.remove('dialogue-avatar-loading');

        const avatarUrl = customer.avatarUrl || customer.imageUrl;
        const avatarCacheKey = (customer.avatarUrl ? customer.id + '_avatar' : customer.id);
        const cachedUrl = this._getCachedImageUrl(avatarCacheKey);

        // 已缓存：直接显示图片
        if (cachedUrl) {
            const img = document.createElement('img');
            img.alt = customer.name || '顾客';
            img.className = 'dialogue-avatar-img';
            img.src = cachedUrl;
            avatarContainer.appendChild(img);
            return;
        }

        // 未缓存：先显示骨架屏loading，再加载图片，永不显示文字兜底
        if (!avatarUrl) {
            avatarContainer.innerHTML = this._skeletonLoaderHTML('small', customer.fallbackColor || '#555');
            return;
        }

        avatarContainer.innerHTML = this._skeletonLoaderHTML('small', customer.fallbackColor || '#555');

        const img = document.createElement('img');
        img.alt = customer.name || '顾客';
        img.className = 'dialogue-avatar-img';
        img.decoding = 'async';

        let loaded = false;
        const swap = () => {
            if (loaded) return;
            loaded = true;
            avatarContainer.innerHTML = '';
            avatarContainer.appendChild(img);
        };
        const onFail = () => {
            if (loaded) return;
            loaded = true;
            // 图片加载失败：继续显示骨架屏（不显示难看的首字兜底），并加个轻微暗色提示
            avatarContainer.innerHTML = this._skeletonLoaderHTML('small', customer.fallbackColor || '#555');
        };

        img.onload = () => swap();
        img.onerror = () => {
            // 降级尝试：如果是头像URL失败，尝试全身立绘
            if (customer.avatarUrl && customer.imageUrl && img.src !== customer.imageUrl) {
                img.src = customer.imageUrl;
                return;
            }
            onFail();
        };

        img.src = avatarUrl;

        // 容错轮询：兼容浏览器缓存不触发onload
        const startAt = Date.now();
        const check = setInterval(() => {
            if (loaded) { clearInterval(check); return; }
            if (img.complete && img.naturalWidth > 0) {
                clearInterval(check);
                swap();
                return;
            }
            if (Date.now() - startAt > 12000) {
                clearInterval(check);
                onFail();
            }
        }, 200);
    }

    // ===== 成就弹窗 =====
    showAchievement(achievement) {
        if (!achievement || !achievement.title) return;
        this._achievementQueue.push(achievement);
        if (!this._isShowingAchievement) {
            this._showNextAchievement();
        }
    }

    _showNextAchievement() {
        if (this._achievementQueue.length === 0) {
            this._isShowingAchievement = false;
            return;
        }

        this._isShowingAchievement = true;
        const achievement = this._achievementQueue.shift();
        const popup = this.el['achievement-popup'];
        const icon = this.el['achievement-icon'];
        const title = this.el['achievement-title'];
        const desc = this.el['achievement-desc'];
        const reward = this.el['achievement-reward'];

        if (!popup) return;

        // 设置成就内容
        const iconSvg = (typeof ICONS !== 'undefined' && ICONS[achievement.icon]) ? ICONS[achievement.icon] : '';
        icon.innerHTML = iconSvg || '🏆';
        title.textContent = achievement.title;
        desc.textContent = achievement.desc || '';
        const rewardMoney = achievement.reward?.money || 0;
        const rewardRep = achievement.reward?.reputation || 0;
        let rewardText = '';
        if (rewardMoney > 0) rewardText += `+¥${rewardMoney}`;
        if (rewardRep > 0) rewardText += (rewardText ? ' ' : '') + `声望+${rewardRep}`;
        reward.textContent = rewardText || '成就解锁！';

        // 重置动画
        popup.classList.remove('hiding');
        popup.style.display = 'flex';
        void popup.offsetWidth; // reflow

        // 暂停游戏
        this.pushPause();

        // 2.5秒后隐藏弹窗并恢复游戏
        const hideTimer = setTimeout(() => {
            popup.classList.add('hiding');
            const animEndHandler = () => {
                popup.removeEventListener('animationend', animEndHandler);
                popup.style.display = 'none';
                this.popPause();
                this._showNextAchievement();
            };
            popup.addEventListener('animationend', animEndHandler);
        }, 2500);
    }

    // ===== 暂停 / 恢复 =====
    pushPause() {
        this.pauseDepth++;
        if (this.pauseDepth === 1) {
            this.game.pause();
            this.pauseAnimations();
            this.pausePatienceTimer();
            this.updateButtons();
            this.updatePhaseHint();
        }
    }

    popPause() {
        if (this.pauseDepth <= 0) return;
        this.pauseDepth--;
        if (this.pauseDepth === 0) {
            this.game.resume();
            this.resumeAnimations();
            this.resumePatienceTimer();
            this.updateButtons();
            this.updatePhaseHint();
        }
    }

    pauseAnimations() {
        const container = document.getElementById('game-container');
        if (container) container.classList.add('game-paused');
    }

    resumeAnimations() {
        const container = document.getElementById('game-container');
        if (container) container.classList.remove('game-paused');
    }

    pausePatienceTimer() {
        if (this.patienceTimer) {
            const elapsed = Date.now() - this.patienceStart;
            this.patienceRemaining = Math.max(0, this.patienceDuration - elapsed);
            cancelAnimationFrame(this.patienceTimer);
            this.patienceTimer = null;
        }
    }

    resumePatienceTimer() {
        if (this.patienceRemaining <= 0 || !this.game.currentCustomer) return;
        this.patienceDuration = this.patienceRemaining;
        this.patienceStart = Date.now();
        this.el['patience-bar'].style.display = 'block';

        const tick = () => {
            const elapsed = Date.now() - this.patienceStart;
            const remain = Math.max(0, this.patienceDuration - elapsed);
            const pct = (remain / this.patienceDuration) * 100;
            this.el['patience-fill'].style.width = pct + '%';

            this.el['patience-fill'].classList.remove('warning', 'danger');
            if (pct < 30) {
                this.el['patience-fill'].classList.add('danger');
            } else if (pct < 60) {
                this.el['patience-fill'].classList.add('warning');
            }

            if (remain <= 0) {
                this.clearPatienceTimer();
                this.handlePatienceTimeout();
            } else {
                this.patienceTimer = requestAnimationFrame(tick);
            }
        };
        this.patienceTimer = requestAnimationFrame(tick);
    }

    runWhenResumed(fn, delay) {
        const wrapper = () => {
            if (this.game.paused) {
                setTimeout(wrapper, 100);
            } else {
                fn();
            }
        };
        return setTimeout(wrapper, delay);
    }

    // ===== 事件绑定 =====
    bindEvents() {
        const modeCardsContainer = document.getElementById('mode-cards');
        if (modeCardsContainer) {
            modeCardsContainer.addEventListener('click', (e) => {
                const card = e.target.closest('.mode-card');
                if (!card || card.classList.contains('locked')) return;
                this.selectMode(card.dataset.mode);
            });
            // 同时给每个卡片直接绑定，避免内部绝对定位元素拦截事件
            modeCardsContainer.querySelectorAll('.mode-card').forEach(card => {
                card.addEventListener('click', (e) => {
                    if (card.classList.contains('locked')) return;
                    e.stopPropagation();
                    this.selectMode(card.dataset.mode);
                });
            });
        }

        this.el['btn-start-sell']?.addEventListener('click', () => { this.playSFX('click'); this.startBusiness(); });
        this.el['btn-use-magnet']?.addEventListener('click', () => { this.playSFX('click'); this.handleMagnet(); });

        this.el['btn-menu']?.addEventListener('click', () => { this.playSFX('click'); this.showMenu(); });
        this.el['btn-continue']?.addEventListener('click', () => { this.playSFX('click'); this.hideMenu(); });
        this.el['btn-inventory']?.addEventListener('click', () => { this.playSFX('click'); this.showInventory(); });
        this.el['btn-upgrade']?.addEventListener('click', () => { this.playSFX('click'); this.showUpgrade(); });
        this.el['btn-upgrade-hud']?.addEventListener('click', () => { this.playSFX('click'); this.showUpgrade(); });
        this.el['btn-continue-save']?.addEventListener('click', () => { this.playSFX('click'); this.continueSavedGame(); });
        this.el['btn-menu-credits']?.addEventListener('click', () => { this.playSFX('click'); this.showCredits(); });
        this.el['btn-menu-about']?.addEventListener('click', () => { this.playSFX('click'); this.showAbout(); });
        this.el['btn-menu-achievements']?.addEventListener('click', () => { this.playSFX('click'); this.showAchievementWall(); });
        this.el['btn-menu-codex']?.addEventListener('click', () => { this.playSFX('click'); this.showCustomerCodex(); });
        this.el['btn-close-achievement-wall']?.addEventListener('click', () => this.hideAchievementWall());
        this.el['btn-close-achievement-wall-btn']?.addEventListener('click', () => { this.playSFX('click'); this.hideAchievementWall(); });
        this.el['btn-close-codex']?.addEventListener('click', () => this.hideCustomerCodex());
        this.el['btn-close-codex-btn']?.addEventListener('click', () => { this.playSFX('click'); this.hideCustomerCodex(); });
        document.getElementById('btn-close-codex-detail')?.addEventListener('click', () => this.hideCustomerDetail());
        document.getElementById('btn-close-codex-detail-btn')?.addEventListener('click', () => { this.playSFX('click'); this.hideCustomerDetail(); });
        this.el['btn-close-share']?.addEventListener('click', () => this.hideShare());
        this.el['btn-close-share-btn']?.addEventListener('click', () => { this.playSFX('click'); this.hideShare(); });
        this.el['btn-share-result']?.addEventListener('click', () => { this.playSFX('click'); this.showShare(); });
        this.el['btn-game-settings']?.addEventListener('click', () => { this.playSFX('click'); this.showSettings(); });
        this.el['btn-back-to-menu']?.addEventListener('click', () => { this.playSFX('click'); this.backToMainMenu(); });
        this.el['btn-tutorial']?.addEventListener('click', () => {
            this.playSFX('click');
            this.hideMenu();
            localStorage.removeItem('gualtan_tutorial_seen');
            // 延迟执行避免菜单隐藏与教程启动之间的状态冲突
            setTimeout(() => this.showTutorial(), 50);
        });
        this.el['btn-reset-game']?.addEventListener('click', () => {
            this.playSFX('click');
            // 整个流程延迟执行，避免 TRAE 环境下 confirm 与 React 状态更新冲突
            setTimeout(() => {
                if (!confirm('确定要清除所有存档并重新开始吗？此操作不可恢复。')) return;
                try {
                    localStorage.removeItem('watermelonGame');
                    localStorage.removeItem('watermelonGame_global');
                    localStorage.removeItem('watermelonGame_classic');
                    localStorage.removeItem('watermelonGame_story');
                    localStorage.removeItem('watermelonGame_challenge');
                    localStorage.removeItem('watermelonGame_endless');
                    localStorage.removeItem('watermelonSettings');
                } catch (e) {}
                this.showToast('本地存档已清除', 'success');
                this.resetGame();
            }, 0);
        });
        this.el['btn-close-menu']?.addEventListener('click', () => { this.playSFX('click'); this.hideMenu(); });
        this.el['btn-close-inventory']?.addEventListener('click', () => { this.playSFX('click'); this.hideInventory(); });
        this.el['btn-close-upgrade']?.addEventListener('click', () => { this.playSFX('click'); this.hideUpgrade(); });
        this.el['btn-close-settings']?.addEventListener('click', () => { this.playSFX('click'); this.hideSettings(); });
        this.el['btn-restart']?.addEventListener('click', () => { this.playSFX('click'); this.resetGame(); });
        document.getElementById('btn-close-credits')?.addEventListener('click', () => { this.playSFX('click'); this.hideCredits(); });
        document.getElementById('btn-close-credits-btn')?.addEventListener('click', () => { this.playSFX('click'); this.hideCredits(); });
        document.getElementById('btn-close-about')?.addEventListener('click', () => { this.playSFX('click'); this.hideAbout(); });
        document.getElementById('btn-close-about-btn')?.addEventListener('click', () => { this.playSFX('click'); this.hideAbout(); });

        ['setting-bgm', 'setting-sfx', 'setting-floating-text'].forEach(id => {
            const el = this.el[id];
            if (!el) return;
            el.addEventListener('change', () => {
                const key = id.replace('setting-', '');
                this.settings[key] = el.checked;
                this.saveSettings();
                if (key === 'floatingText') {
                    document.body.classList.toggle('disable-floating-text', !el.checked);
                }
                if (key === 'bgm' || key === 'sfx') {
                    this.applyAudioSettings();
                }
            });
        });

        this.el['settings-modal']?.addEventListener('click', (e) => {
            if (e.target === this.el['settings-modal']) this.hideSettings();
        });
        this.el['btn-summary-ok']?.addEventListener('click', () => this.hideDaySummary());
        this.el['btn-chapter-intro-ok']?.addEventListener('click', () => {
            this.playSFX('click');
            const modal = this.el['chapter-intro-modal'];
            if (modal && modal.classList.contains('challenge-style')) {
                this.handleChallengeDayIntroOk();
            } else {
                this.handleChapterIntroOk();
            }
        });
        this.el['chapter-intro-modal']?.addEventListener('click', (e) => {
            if (e.target === this.el['chapter-intro-modal']) {
                const modal = this.el['chapter-intro-modal'];
                if (modal && modal.classList.contains('challenge-style')) {
                    this.handleChallengeDayIntroOk();
                } else {
                    this.handleChapterIntroOk();
                }
            }
        });
        this.el['btn-mode-intro-ok']?.addEventListener('click', () => { this.playSFX('click'); this.handleModeIntroOk(); });
        this.el['mode-intro-modal']?.addEventListener('click', (e) => {
            if (e.target === this.el['mode-intro-modal']) this.handleModeIntroOk();
        });

        // 引导教程事件绑定
        this.el['btn-guide-next']?.addEventListener('click', () => this._guideNext());
        this.el['btn-guide-skip']?.addEventListener('click', () => this._guideSkip());
        // 窗口大小变化时重新定位引导（防抖）
        let guideResizeTimer = null;
        window.addEventListener('resize', () => {
            if (!this._guideActive) return;
            if (guideResizeTimer) clearTimeout(guideResizeTimer);
            guideResizeTimer = setTimeout(() => {
                const steps = this.getGuideSteps();
                const step = steps[this._guideStepIndex];
                if (step) this._positionGuide(step);
            }, 150);
        });

        this.el['btn-achievement-expand']?.addEventListener('click', () => { this.playSFX('click'); this.showAchievementWall(); });
        this.el['btn-cover-stall']?.addEventListener('click', () => this.handleCoverStall());

        // 秤显示屏点击 -> 弹出报价模态框
        this.el['scale-screen']?.addEventListener('click', () => { this.showPricingModal(); });

        // 报价模态框关闭按钮
        this.el['btn-pricing-close']?.addEventListener('click', () => { this.playSFX('click'); this.hidePricingModal(); });

        // 点击模态框背景关闭
        this.el['pricing-modal']?.addEventListener('click', (e) => {
            if (e.target === this.el['pricing-modal']) {
                this.hidePricingModal();
            }
        });

        // 初始化数字键盘
        this.initKeypad();
    }

    playSFX(type) {
        if (typeof gameAudio !== 'undefined') {
            gameAudio.playSFX(type);
        }
    }

    formatMoney(amount) {
        const num = Number(amount) || 0;
        const sign = num < 0 ? '-' : '';
        return sign + '¥' + Math.abs(num).toFixed(0);
    }

    showToast(message, type = 'default', duration = 2700) {
        const container = this.el['toast-container'];
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => toast.remove(), duration);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // ===== 开机免责声明逻辑 =====
    const disclaimer = document.getElementById('disclaimer-screen');
    const disclaimerBtn = document.getElementById('btn-disclaimer-ok');

    function dismissDisclaimer() {
        if (!disclaimer) return;
        disclaimer.classList.add('fade-out');
        // 等淡出动画结束后从 DOM 移除，释放资源
        setTimeout(() => {
            if (disclaimer.parentNode) {
                disclaimer.parentNode.removeChild(disclaimer);
            }
            // 确保此时再初始化游戏（保证不被黑屏层遮挡）
            if (!window.game) {
                window.game = new Game();
                window.ui = new UI(window.game);
            }
        }, 850);
    }

    if (disclaimer && disclaimerBtn) {
        // 点击按钮关闭
        disclaimerBtn.addEventListener('click', dismissDisclaimer);
        // 10秒后自动关闭，防止按钮失效
        setTimeout(dismissDisclaimer, 10000);
    } else {
        // 未找到免责层则直接初始化（兼容旧页）
        window.game = new Game();
        window.ui = new UI(window.game);
    }
});
