class Game {
    constructor() {
        this.money = GAME_CONFIG.initialMoney;
        this.day = GAME_CONFIG.initialDay;
        this.magnet = GAME_CONFIG.initialMagnet;
        this.reputation = GAME_CONFIG.initialReputation;
        this.inventory = {};

        this.phase = 'idle';
        this.currentCustomer = null;
        this.customerChoice = null;
        this.playerChoice = null;
        this.isBusinessOpen = false;
        this.customersServed = 0;
        this.magnetActive = false;
        this.currentWeight = 0;
        this.currentPrice = 0;

        this.selectedMelonType = null;
        this.selectedMelonWeight = 0;
        this.playerPrice = 0;
        this.customerDemand = null;

        this.huaqiangDialogIndex = 0;
        this.isHuaqiangEvent = false;
        this.gameOver = false;
        this.paused = false;
        this.gameMode = 'classic';

        this.todayProfit = 0;
        this.todayRevenue = 0;
        this.todayTransactions = [];
        this.todaySatisfaction = 0;
        this.todayComplaints = 0;

        this.weather = 'sunny';
        this.timePeriodIndex = 0;

        this.upgrades = {
            magnetStock: 0,
            customerFlow: 0,
            reputationBoost: 0,
            earlyWarning: 0,
            connections: 0,
            quickPack: 0,
            officialLicense: 0,
            // 瓜种解锁升级项
            unlockQilin: 0,
            unlockTefeng: 0,
            unlock8424: 0,
            unlockSeedless: 0,
            shelfExpansion: 0
        };

        this.customerPool = ['sidekickBlack', 'sidekickStrong', 'sidekickYoung', 'cyclist', 'oldSpectator', 'auntie', 'peerVendor', 'cook', 'genghisChicken', 'jiege', 'liuHaizhu', 'zhugeliang', 'henry', 'fuehrer', 'jinkela', 'sunxiaochuan', 'dailige', 'shenying', 'lubenwei', 'daoge', 'laoba', 'huge', 'shiye', 'yssl', 'pineapple', 'yingliu', 'arnold', 'tanjing', 'jinguan', 'rickroll', 'mengnan', 'gotham', 'lingyuan', 'mabaoguo', 'kfc', 'heiren', 'amino', 'xiaoniao', 'xiangjiao', 'vanr', 'yeshou', 'daliwang', 'yaobai', 'dongyong', 'him', 'lanlanlu'];

        // 每日市场波动：某些瓜种当天价格涨跌
        this.marketTrends = {};

        // 新增可玩性状态
        this.combo = 0;
        this.lastServeTime = 0;
        this.specialEvent = null;
        this.bargainDiscount = 0;
        this.pendingDouble = false;
        this.todayHonestCount = 0;
        this.todayCheatCount = 0;
        this.totalPlayedDays = 0;

        // 挑战模式倒计时
        this.challengeTimer = null;
        this.challengeTimeLeft = 0;
        this.challengeStartTime = 0;
        this.challengeVictory = false;
        this._challengeMoneyAchieved = false;
        this._challengeReputationAchieved = false;
        this.storyChapter = 'ch1';
        this.storyVictory = false;

        // 城管事件状态
        this.chengguanEvent = null;
        this.chengguanCaughtCount = 0;
        this.chengguanAvoidStreak = 0;
        this.totalFinesToday = 0;
        this.wasFinedToday = false;
        this._chengguanCooldownUntil = 0;

        // 任务系统
        this.totalEarnedMoney = 0;
        this.noComplaintStreak = 0;
        this.questProgress = {};
        this.completedQuests = new Set();

        // 熟客记忆：记录每种顾客被成功欺骗的次数，影响后续被发现概率
        this.customerMemory = {};
        // 全局已遇顾客（跨模式共享，用于图鉴）
        this.globalEncountered = new Set();
        this.unlockedModes = new Set(['classic']);
        this.maxDayReached = 1;
        this.modeMaxDays = { classic: 0, story: 0, challenge: 0, endless: 0 };
        this.forcedChengguanPending = false;
        this.storyFailure = false;

        this.initInventory();
        this.generateWeather();
        this.loadGame();
        this.initQuestProgress();
    }

    initInventory() {
        for (const key in WATERMELONS) {
            if (key !== 'raw') {
                this.inventory[key] = 5;
            } else {
                this.inventory[key] = 3;
            }
        }
    }

    getUnlockedMelons() {
        const unlocked = [];
        for (const key in WATERMELONS) {
            const melon = WATERMELONS[key];
            // 初始解锁的瓜种
            if (melon.unlocked) {
                unlocked.push(key);
                continue;
            }
            // 通过升级解锁的瓜种：检查对应的解锁升级项
            const upgradeKey = 'unlock' + key.charAt(0).toUpperCase() + key.slice(1);
            if (this.upgrades[upgradeKey] && this.upgrades[upgradeKey] > 0) {
                unlocked.push(key);
                continue;
            }
        }
        return unlocked;
    }

    // 获取已解锁的瓜架槽位数量
    getUnlockedShelfSlots() {
        if (typeof MELON_SHELVES === 'undefined') return 6;
        let count = 0;
        MELON_SHELVES.slots.forEach(slot => {
            if (slot.unlocked) {
                count++;
            } else if (slot.unlockCondition && slot.unlockCondition.type === 'upgrade') {
                const level = this.upgrades[slot.unlockCondition.upgradeId] || 0;
                if (level >= slot.unlockCondition.level) {
                    count++;
                }
            }
        });
        return count;
    }

    getCustomerDemand() {
        const unlockedMelons = this.getUnlockedMelons().filter(t => t !== 'raw');
        if (unlockedMelons.length === 0) {
            return null;
        }

        let preferredTypes = this.currentCustomer?.preferredTypes || unlockedMelons;
        preferredTypes = preferredTypes.filter(t => unlockedMelons.includes(t) && t !== 'raw');
        if (preferredTypes.length === 0) {
            preferredTypes = unlockedMelons;
        }

        const melonType = preferredTypes[Math.floor(Math.random() * preferredTypes.length)];

        return {
            melonType: melonType
        };
    }

    pickMelonFromShelf(melonId) {
        if (!melonId || !WATERMELONS[melonId]) {
            return { success: false, message: '瓜种不存在。' };
        }
        if (!this.inventory[melonId] || this.inventory[melonId] <= 0) {
            return { success: false, message: `${WATERMELONS[melonId].name} 没有库存了！` };
        }

        this.selectedMelonType = melonId;
        let baseWeight = 3 + Math.random() * 5;
        if (this.pendingDouble) {
            baseWeight *= 1.6;
        }
        this.selectedMelonWeight = parseFloat(baseWeight.toFixed(2));

        this.phase = 'weighingMelon';
        return {
            success: true,
            melonType: melonId,
            weight: this.selectedMelonWeight,
            message: `从瓜架上拿了一个 ${WATERMELONS[melonId].name}，重 ${this.selectedMelonWeight} 斤。`
        };
    }

    calculateSuggestedPrice(melonId, weight) {
        const melon = WATERMELONS[melonId];
        if (!melon) return 0;

        // 生瓜蛋子没有正常单价，用最小正常瓜价兜底，确保计算不崩溃
        let pricePerJin = melon.pricePerJin || 0;
        if (pricePerJin <= 0) {
            const minNormalPrice = Math.min(
                ...Object.values(WATERMELONS)
                    .filter(m => m.pricePerJin > 0)
                    .map(m => m.pricePerJin)
            );
            pricePerJin = minNormalPrice || 1.8;
        }

        let finalWeight = weight;
        if (this.magnetActive) {
            finalWeight = weight * 1.3;
        }

        const weatherMultiplier = this.getWeatherMultiplier();
        const marketTrend = 1 + this.getMarketTrend(melonId);
        const weather = WEATHER_TYPES[this.weather];
        const sensitivityMod = weather ? (weather.priceSensitivityMod || 1) : 1;
        const sensitivityMultiplier = 1 + (1 - sensitivityMod) * 0.5;
        let price = finalWeight * pricePerJin * weatherMultiplier * marketTrend * sensitivityMultiplier;

        // 吸铁石双重涨价：重量增30% + 额外加价15%
        if (this.magnetActive) {
            price *= 1.15;
        }

        if (this.pendingDouble) {
            price *= 1.6;
        }

        if (this.bargainDiscount > 0) {
            price *= (1 - this.bargainDiscount);
        }

        return Math.round(price * 100) / 100;
    }

    submitPlayerPrice(price) {
        if (this.phase !== 'weighingMelon') {
            return { success: false, message: '现在还不能报价。' };
        }
        const numPrice = parseFloat(price);
        if (isNaN(numPrice) || numPrice <= 0) {
            return { success: false, message: '请输入有效的价格。' };
        }
        this.playerPrice = numPrice;
        this.phase = 'customerJudging';
        return { success: true, price: numPrice };
    }

    judgeCustomerAcceptance() {
        if (this.phase !== 'customerJudging') {
            return { success: false, message: '现在不是顾客判断阶段。' };
        }

        const melonId = this.selectedMelonType;
        const weight = this.selectedMelonWeight;
        const suggestedPrice = this.calculateSuggestedPrice(melonId, weight);
        const playerPrice = this.playerPrice;

        const actualType = melonId;
        const isRaw = actualType === 'raw';
        const demand = this.customerDemand;
        const typeMatch = demand ? (demand.melonType === melonId) : true;

        const inspectorEvent = this.specialEvent === 'inspector';
        if (inspectorEvent && (isRaw || this.magnetActive)) {
            return { accept: false, foundRaw: isRaw, foundMagnet: this.magnetActive, isInspector: true };
        }

        if (this.currentCustomer && this.currentCustomer.mustFindCheat) {
            if (isRaw || this.magnetActive) {
                return { accept: false, foundRaw: isRaw, foundMagnet: this.magnetActive, isHuaqiang: true };
            }
        }

        const customerId = this.currentCustomer ? this.currentCustomer.id : 'unknown';
        const memoryCount = this.customerMemory[customerId] || 0;
        const baseSuspicion = this.currentCustomer ? this.currentCustomer.suspicion : 0.3;
        const suspicion = Math.min(0.95, baseSuspicion + memoryCount * 0.06);
        const randomChance = Math.random();

        if (isRaw) {
            // 生瓜：顾客发现的概率较低，没发现则按顾客点的瓜种价格成交
            // 基础不被发现概率约88%，随成功次数递减
            const rawCatchRate = Math.min(0.5, baseSuspicion * 0.4 + memoryCount * 0.04);
            if (randomChance < rawCatchRate) {
                return { accept: false, foundRaw: true, foundMagnet: false, isHuaqiang: false, isInspector: false };
            }
            // 没被发现！按顾客点的瓜种结算，跳过类型/重量/价格检查
            const orderedMelonId = this.customerDemand?.melonType || this.selectedMelonType;
            const orderedPrice = this.calculateSuggestedPrice(orderedMelonId, this.selectedMelonWeight);
            return {
                accept: true,
                suggestedPrice: orderedPrice,
                playerPrice: this.playerPrice,
                priceRatio: this.playerPrice / (orderedPrice || 1),
                foundRaw: false,
                foundMagnet: false,
                isRawCheat: true
            };
        }

        // 诸葛亮：算无遗策，用吸铁石必被识破
        if (this.magnetActive && this.currentCustomer?.id === 'zhugeliang') {
            return { accept: false, foundRaw: false, foundMagnet: true, isHuaqiang: false };
        }

        if (this.magnetActive && randomChance < suspicion * 0.2) {
            return { accept: false, foundRaw: false, foundMagnet: true, isHuaqiang: false };
        }

        if (!typeMatch) {
            const wrongTypeRejectChance = 0.6 + suspicion * 0.3;
            if (Math.random() < wrongTypeRejectChance) {
                return { accept: false, wrongType: true };
            }
        }

        const priceRatio = playerPrice / suggestedPrice;

        // 建议价或更低：总是接受
        if (priceRatio <= 1.0) {
            return {
                accept: true,
                suggestedPrice: suggestedPrice,
                playerPrice: playerPrice,
                priceRatio: priceRatio,
                foundRaw: false,
                foundMagnet: false
            };
        }

        // 高价：基于顾客价格敏感度判定
        const sensitivity = this.currentCustomer?.priceSensitivity ?? 0.5;
        // 敏感度越低(0)接受加价越高(30%)，敏感度越高(1)接受加价越低(5%)
        const maxMarkup = (1 - sensitivity) * 0.30 + 0.05;
        // 声望加成：每10点声望加1%容忍度，±6%封顶
        const repBonus = Math.max(-0.06, Math.min(0.06, (this.reputation - 40) * 0.001));
        // 吸铁石加成：顾客被蒙蔽，接受更高的加价
        const magnetBonus = this.magnetActive ? 0.15 : 0;
        const maxAcceptableRatio = 1.0 + maxMarkup + repBonus + magnetBonus;
        const accepted = priceRatio <= maxAcceptableRatio;

        return {
            accept: accepted,
            suggestedPrice: suggestedPrice,
            playerPrice: playerPrice,
            priceRatio: priceRatio,
            foundRaw: false,
            foundMagnet: false
        };
    }

    getModeConfig() {
        if (typeof GAME_MODES !== 'undefined' && GAME_MODES[this.gameMode]) {
            return GAME_MODES[this.gameMode];
        }
        return {
            initialMoney: GAME_CONFIG.initialMoney,
            initialReputation: GAME_CONFIG.initialReputation,
            initialDay: GAME_CONFIG.initialDay,
            maxCustomersPerDay: GAME_CONFIG.maxCustomersPerDay,
            endless: false,
            chengguanEnabled: true,
            huaqiangEnabled: true,
            questTreeEnabled: true
        };
    }

    getCurrentStoryChapter() {
        const config = this.getModeConfig();
        if (!config.chapters) return null;
        let chapter = config.chapters[0];
        for (const ch of config.chapters) {
            if (this.day >= ch.day) chapter = ch;
        }
        return chapter;
    }

    isStoryChapterDay() {
        const config = this.getModeConfig();
        if (this.gameMode !== 'story' || !config.chapters) return false;
        return config.chapters.some(ch => ch.day === this.day);
    }

    // 剧情模式：功能是否已解锁（根据章节进度）
    isFeatureUnlocked(feature) {
        if (this.gameMode !== 'story') return true;
        const config = this.getModeConfig();
        if (!config || !config.chapters) return true;
        // 按天数判断：到达对应天数即解锁
        const unlockAt = {
            'cheat': 5,      // 偷换生瓜：第5章（第5天）
            'magnet': 1,     // 吸铁石：永久解锁（第1天可用）
            'chengguan': 6,  // 城管/掩护：第6章（第6天）
            'huaqiang': 3    // 华强：第3章（第3天）
        };
        const threshold = unlockAt[feature];
        if (threshold === undefined) return true;
        return this.day >= threshold;
    }

    getModeMaxDay(mode) {
        return this.modeMaxDays[mode] || 0;
    }

    checkModeUnlocks() {
        // 根据各模式已到达天数处理 unlocks 解锁
        if (typeof GAME_MODES === 'undefined') return false;
        let changed = false;
        for (const mode in GAME_MODES) {
            const config = GAME_MODES[mode];
            if (!config || !config.unlocks) continue;
            for (const unlockMode in config.unlocks) {
                if (this.unlockedModes.has(unlockMode)) continue;
                const req = config.unlocks[unlockMode];
                if (!req) continue;
                let unlocked = false;
                if (req.type === 'modeDay' && req.mode) {
                    unlocked = (this.modeMaxDays[req.mode] || 0) >= req.value;
                } else if (req.type === 'classicDay') {
                    unlocked = (this.modeMaxDays['classic'] || 0) >= req.value;
                } else if (req.type === 'day') {
                    unlocked = (this.maxDayReached || 0) >= req.value;
                }
                if (unlocked) {
                    this.unlockedModes.add(unlockMode);
                    changed = true;
                }
            }
        }
        return changed;
    }

    startChallengeTimer() {
        const config = this.getModeConfig();
        if (this.gameMode !== 'challenge' || !config.timeLimit) return;
        this.challengeStartTime = Date.now();
        this.challengeTimeLeft = config.timeLimit;
    }

    getChallengeTimeLeft() {
        if (this.gameMode !== 'challenge' || !this.challengeStartTime) return 0;
        const config = this.getModeConfig();
        const elapsed = (Date.now() - this.challengeStartTime) / 1000;
        return Math.max(0, Math.ceil(config.timeLimit - elapsed));
    }

    isChallengeTimeout() {
        return this.gameMode === 'challenge' && this.getChallengeTimeLeft() <= 0;
    }

    getCurrentChallengeGoal() {
        const config = this.getModeConfig();
        if (this.gameMode !== 'challenge' || !config.challengeGoals) return null;
        return config.challengeGoals.find(g => g.day === this.day) || null;
    }

    getChallengeTotalDays() {
        const config = this.getModeConfig();
        if (!config.challengeGoals) return 5;
        return config.challengeGoals.length;
    }

    checkChallengeGoals() {
        if (this.gameMode !== 'challenge') return { money: false, reputation: false, all: false };
        const goal = this.getCurrentChallengeGoal();
        if (!goal) return { money: false, reputation: false, all: false };
        const moneyOk = this.money >= goal.targetMoney;
        const repOk = this.reputation >= goal.targetReputation;
        return {
            money: moneyOk,
            reputation: repOk,
            all: moneyOk && repOk,
            targetMoney: goal.targetMoney,
            targetReputation: goal.targetReputation,
            moneyProgress: Math.min(1, this.money / goal.targetMoney),
            reputationProgress: Math.min(1, this.reputation / goal.targetReputation)
        };
    }

    checkChallengeTimeout() {
        if (this.gameMode !== 'challenge' || !this.isBusinessOpen || this.paused) return false;
        if (this.phase === 'gameOver' || this.phase === 'dayEnd') return false;
        if (this.isChallengeTimeout()) {
            this.phase = 'dayEnd';
            return true;
        }
        return false;
    }

    startMode(mode) {
        this.gameMode = mode || 'classic';
        const config = this.getModeConfig();

        // 尝试加载该模式的独立存档
        const modeSave = this.loadModeSave(mode);
        if (modeSave && !modeSave.gameOver) {
            // 恢复该模式的存档
            this.money = modeSave.money ?? config.initialMoney;
            this.day = modeSave.day ?? config.initialDay;
            this.reputation = modeSave.reputation ?? config.initialReputation;
            this.inventory = modeSave.inventory || {};
            this.upgrades = modeSave.upgrades || {};
            this.magnet = modeSave.magnet ?? GAME_CONFIG.initialMagnet;
            this.endlessCustomerBonus = modeSave.endlessCustomerBonus || 0;
            this.endlessChengguanBonus = modeSave.endlessChengguanBonus || 0;
            this.noComplaintStreak = modeSave.noComplaintStreak ?? 0;
            this.questProgress = modeSave.questProgress || {};
            this.completedQuests = new Set(modeSave.completedQuests || []);
            this.customerMemory = modeSave.customerMemory || {};
            this.storyChapter = modeSave.storyChapter || this.getCurrentStoryChapter()?.id || 'ch1';
            this.storyVictory = false;
            this.storyFailure = false;
        } else {
            // 全新开始该模式
            this.money = config.initialMoney;
            this.day = config.initialDay;
            this.reputation = config.initialReputation;
            this.magnet = GAME_CONFIG.initialMagnet;
            this.inventory = {};
            this.upgrades = {
                magnetStock: 0,
                customerFlow: 0,
                reputationBoost: 0,
                earlyWarning: 0,
                connections: 0,
                quickPack: 0,
                officialLicense: 0
            };
            this.endlessCustomerBonus = 0;
            this.endlessChengguanBonus = 0;
            this.noComplaintStreak = 0;
            this.questProgress = {};
            this.completedQuests = new Set();
            this.customerMemory = {};
            this.storyChapter = this.getCurrentStoryChapter()?.id || 'ch1';
            this.storyVictory = false;
            this.storyFailure = false;
        }

        // 无尽模式：自动解锁全部瓜种和瓜架
        if (this.gameMode === 'endless') {
            this.upgrades.unlockQilin = 1;
            this.upgrades.unlockTefeng = 1;
            this.upgrades.unlock8424 = 1;
            this.upgrades.unlockSeedless = 1;
            this.upgrades.shelfExpansion = 4;
        }

        this.customersServed = 0;
        this.todayProfit = 0;
        this.todayRevenue = 0;
        this.todayTransactions = [];
        this.todaySatisfaction = 0;
        this.todayComplaints = 0;
        this.todayHonestCount = 0;
        this.todayCheatCount = 0;
        this.totalFinesToday = 0;
        this.wasFinedToday = false;
        this.chengguanCaughtCount = 0;
        this.chengguanAvoidStreak = 0;
        this.combo = 0;
        this.lastServeTime = 0;
        this.specialEvent = null;
        this.bargainDiscount = 0;
        this.pendingDouble = false;
        this.gameOver = false;
        this.phase = 'idle';
        this.currentCustomer = null;
        this.customerChoice = null;
        this.playerChoice = null;
        this.isBusinessOpen = false;
        this.magnetActive = false;
        this.currentWeight = 0;
        this.currentPrice = 0;
        this.selectedMelonType = null;
        this.selectedMelonWeight = 0;
        this.playerPrice = 0;
        this.customerDemand = null;
        this.chengguanEvent = null;
        this._chengguanCooldownUntil = 0;
        this.challengeTimer = null;
        this.challengeTimeLeft = 0;
        this.challengeVictory = false;
        this._challengeMoneyAchieved = false;
        this._challengeReputationAchieved = false;
        this.forcedStoryEvent = null;
        this.forcedChengguanPending = false;
        this._challengePausedAt = null;

        // 记录该模式已到达的天数
        this.modeMaxDays[mode] = Math.max(this.modeMaxDays[mode] || 0, this.day);

        if (Object.keys(this.inventory).length === 0) {
            this.initInventory();
        }
        this.generateWeather();
        this.initQuestProgress();

        // 处理模式解锁（经典模式天数达标后解锁挑战/无尽）
        this.checkModeUnlocks();

        // 无尽模式：根据已玩天数进行难度缩放
        if (config.endless && this.totalPlayedDays > 1) {
            const scale = config.scaling || {};
            this.endlessCustomerBonus = (scale.customerFlowIncreasePerDay || 0) * (this.totalPlayedDays - 1);
            this.endlessChengguanBonus = (scale.chengguanChanceIncreasePerDay || 0) * (this.totalPlayedDays - 1);
        }

        this.saveGame();
    }

    generateWeather() {
        const types = Object.keys(WEATHER_TYPES);
        // 晴朗/多云为主，极端天气概率较低
        const weights = [0.22, 0.18, 0.14, 0.12, 0.12, 0.08, 0.05, 0.05, 0.04];
        const rand = Math.random();
        let cumulative = 0;
        for (let i = 0; i < types.length; i++) {
            cumulative += weights[i];
            if (rand < cumulative) {
                this.weather = types[i];
                return;
            }
        }
        this.weather = types[0];
    }

    getWeatherMultiplier() {
        return WEATHER_TYPES[this.weather]?.multiplier || 1.0;
    }

    getCurrentTimePeriod() {
        const max = this.getMaxCustomersPerDay();
        const index = Math.min(this.customersServed, max - 1, TIME_PERIODS.length - 1);
        return TIME_PERIODS[index];
    }

    getReputationLevel() {
        let level = REPUTATION_LEVELS[0];
        for (const l of REPUTATION_LEVELS) {
            if (this.reputation >= l.min) {
                level = l;
            }
        }
        return level;
    }

    getMaxCustomersPerDay() {
        const config = this.getModeConfig();
        const base = (config.maxCustomersPerDay || GAME_CONFIG.maxCustomersPerDay) + (this.upgrades.customerFlow || 0);
        const endlessBonus = this.endlessCustomerBonus || 0;
        const weather = WEATHER_TYPES[this.weather];
        const flowMod = weather ? (weather.customerFlowMod || 1) : 1;
        return Math.max(1, Math.round((base + endlessBonus) * flowMod));
    }

    // ===== 城管事件 =====
    getChengguanBaseChance() {
        const config = this.getModeConfig();
        if (config.chengguanEnabled === false) return 0;

        let chance = 0.06;
        // 天数越高概率略高
        chance += Math.min(0.08, (this.day - 1) * 0.006);
        // 声望越低越容易被盯上
        chance += Math.max(0, (50 - this.reputation) * 0.0015);
        // 今天作弊次数越多越容易被盯上
        chance += Math.min(0.12, this.todayCheatCount * 0.03);
        // 雨天/雾霾概率更高
        const weather = WEATHER_TYPES[this.weather];
        if (weather && (this.weather === 'lightRain' || this.weather === 'heavyRain' || this.weather === 'thunderstorm' || this.weather === 'foggy')) {
            chance += 0.05;
        }
        // 无尽模式难度缩放
        chance += (this.endlessChengguanBonus || 0);
        // 正规执照降低概率
        const licenseLevel = this.upgrades.officialLicense || 0;
        const licenseReduction = UPGRADES.officialLicense ? UPGRADES.officialLicense.effect(licenseLevel) : 0;
        chance -= licenseReduction;
        return Math.max(0.01, Math.min(0.45, chance));
    }

    rollChengguanEvent() {
        if (!this.isBusinessOpen || this.chengguanEvent || this.phase === 'gameOver' || this.paused) {
            return false;
        }
        // 新手保护：前2天不来城管
        if (this.day <= 2) return false;
        // 剧情模式章节日强制城管事件
        if (this.forcedChengguanPending) {
            this.forcedChengguanPending = false;
            this.startChengguanEvent();
            return true;
        }
        if (Date.now() < this._chengguanCooldownUntil) {
            return false;
        }
        if (this.customersServed >= this.getMaxCustomersPerDay()) {
            return false;
        }
        const chance = this.getChengguanBaseChance();
        if (Math.random() < chance) {
            this.startChengguanEvent();
            return true;
        }
        return false;
    }

    startChengguanEvent() {
        if (!this.isBusinessOpen || this.chengguanEvent) return;

        const warningBonus = (this.upgrades.earlyWarning || 0) * 2;
        const reactionBonus = (this.upgrades.quickPack || 0) * 2;
        // 缩短响应时间，增加难度
        const warningTime = 3 + warningBonus;
        const reactionTime = 3.5 + reactionBonus;

        this.chengguanEvent = {
            phase: 'warning',
            startTime: Date.now(),
            warningTime: warningTime * 1000,
            reactionTime: reactionTime * 1000,
            timer: null,
            violationsFound: [],
            resolved: false,
            totalTime: (warningTime + reactionTime) * 1000
        };

        this.phase = 'chengguan';
        if (typeof ui !== 'undefined' && ui.showChengguanWarning) {
            ui.showChengguanWarning(this.chengguanEvent.totalTime, this.chengguanEvent.totalTime);
            ui.showCoverButton();
            ui.showChengguanOfficer();
        }

        // 倒计时结束后自动判定
        this.chengguanEvent.timer = setTimeout(() => {
            if (this.chengguanEvent && !this.chengguanEvent.resolved) {
                this.resolveChengguanEvent(false);
            }
        }, this.chengguanEvent.totalTime);
    }

    getChengguanViolations() {
        const violations = [];
        if (this.magnetActive) violations.push('magnet');
        const plateMelon = document.getElementById('plate-melon');
        if (plateMelon && plateMelon.classList.contains('raw')) violations.push('raw');
        if (this.playerChoice === 'cheat') violations.push('cheating');
        return violations;
    }

    resolveChengguanEvent(hide = false) {
        if (!this.chengguanEvent || this.chengguanEvent.resolved) return null;
        this.chengguanEvent.resolved = true;

        if (this.chengguanEvent.timer) {
            clearTimeout(this.chengguanEvent.timer);
            this.chengguanEvent.timer = null;
        }

        if (typeof ui !== 'undefined') {
            ui.hideChengguanWarning();
            ui.hideCoverButton();
        }

        const violations = this.getChengguanViolations();
        const hadViolations = violations.length > 0;
        const isSevere = violations.includes('magnet') && violations.includes('raw');

        let result = { violations, message: '', reputationChange: 0, fine: 0, seized: 0, caught: false, severe: false };

        if (!hadViolations) {
            // 无违规：城管离开，声望 +5
            this.reputation = Math.min(100, this.reputation + 5);
            this.chengguanAvoidStreak++;
            result.reputationChange = 5;
            result.message = '城管检查了一番，没发现异常，离开了。';
        } else if (hide) {
            // 玩家掩护：清除吸铁石、重置作弊状态
            this.magnetActive = false;
            this.playerChoice = null;
            const plateMelon = document.getElementById('plate-melon');
            if (plateMelon) plateMelon.classList.remove('raw');

            // 掩护后仍可能有瓜在秤上，但只要不是正在 cheat 状态就不算
            const afterViolations = this.getChengguanViolations();
            if (afterViolations.length === 0) {
                this.reputation = Math.max(0, this.reputation - 5);
                this.chengguanAvoidStreak++;
                result.reputationChange = -5;
                result.message = '你眼疾手快藏起吸铁石，城管没抓到把柄，悻悻离去。';
                this.updateQuestProgress('chengguanHideMagnet', { amount: 1 });
            } else {
                // 掩护了但还有可见违规（如生瓜已在秤上）
                result = this.applyChengguanPenalty(result, violations, isSevere);
            }
        } else {
            result = this.applyChengguanPenalty(result, violations, isSevere);
        }

        this.updateQuestProgress('chengguanAvoidStreak', { amount: this.chengguanAvoidStreak });

        if (typeof ui !== 'undefined') {
            ui.hideChengguanOfficer();
            if (result.caught) {
                ui.shakeScreen();
                ui.showToast(result.message, 'error');
            } else {
                ui.showToast(result.message, result.reputationChange >= 0 ? 'success' : 'warning');
            }
        }

        this.chengguanEvent = null;
        this._chengguanCooldownUntil = Date.now() + 8000;

        // 多次被抓触发 Game Over
        if (this.chengguanCaughtCount >= 3) {
            this.gameOver = true;
            this.phase = 'gameOver';
            if (typeof ui !== 'undefined' && ui.showGameOver) {
                ui.showGameOver();
            }
            return result;
        }

        // 严重违规结束当天，不恢复普通流程
        if (result.severe) {
            return result;
        }

        // 恢复普通流程
        this.phase = 'idle';
        if (typeof ui !== 'undefined' && ui.spawnNextCustomer) {
            ui.spawnNextCustomer();
        }

        return result;
    }

    applyChengguanPenalty(result, violations, isSevere) {
        this.chengguanCaughtCount++;
        this.chengguanAvoidStreak = 0;

        const connectionsLevel = this.upgrades.connections || 0;
        const reduction = UPGRADES.connections ? UPGRADES.connections.effect(connectionsLevel) : 0;
        const fineBase = 80 * (1 - reduction);
        const fine = Math.max(10, Math.round(fineBase));
        const seized = Math.round(this.todayRevenue * 0.25);

        this.money = Math.max(0, this.money - fine);
        this.todayProfit -= fine;
        this.todayRevenue = Math.max(0, this.todayRevenue - seized);
        this.totalFinesToday += fine;
        this.wasFinedToday = true;

        let reputationChange = -15;
        if (isSevere) reputationChange = -30;
        this.reputation = Math.max(0, this.reputation + reputationChange);

        this.todayTransactions.push({
            customer: '城管',
            type: 'normal',
            price: -fine,
            profit: -fine,
            success: false,
            chengguan: true
        });

        result.fine = fine;
        result.seized = seized;
        result.reputationChange = reputationChange;
        result.caught = true;
        result.severe = isSevere;

        if (isSevere) {
            result.message = `城管查获吸铁石和生瓜，情节严重！罚款 ¥${fine}，没收部分收入，收摊！`;
            // 结束当天
            if (typeof ui !== 'undefined' && ui.endDay) {
                setTimeout(() => ui.endDay(), 1200);
            }
        } else {
            const violationText = violations.includes('magnet') ? '秤下有吸铁石' : (violations.includes('raw') ? '秤上是生瓜' : '正在偷换生瓜');
            result.message = `城管发现${violationText}，罚款 ¥${fine}，没收 ¥${seized} 当日收入，声望下降。`;
        }

        return result;
    }

    // ===== 任务系统（三星成就）=====
    initQuestProgress() {
        if (typeof QUESTS === 'undefined') return;
        for (const id in QUESTS) {
            if (!this.questProgress[id]) {
                this.questProgress[id] = { current: 0, starClaimed: [false, false, false] };
            }
        }
        // 初始声望可能已满足任务
        this.updateQuestProgress('reachReputation', { amount: this.reputation });
    }

    _getQuestTarget(quest, starIndex) {
        if (quest.tiers && quest.tiers[starIndex]) {
            return quest.tiers[starIndex].target;
        }
        // 兼容旧格式
        if (quest.requirements && quest.requirements[0]) {
            return quest.requirements[0].target;
        }
        return 1;
    }

    _questMatchesType(quest, type, params) {
        const reqType = quest.requirementType || (quest.requirements && quest.requirements[0]?.type);
        if (reqType !== type) return false;

        const reqParam = quest.requirementParam || {};
        const req = quest.requirements?.[0] || {};

        if ((reqParam.melon || req.melon) && (reqParam.melon || req.melon) !== params.melon) return false;
        if ((reqParam.weather || req.weather) && (reqParam.weather || req.weather) !== params.weather) return false;
        if ((reqParam.customer || req.customer) && (reqParam.customer || req.customer) !== params.customer) return false;

        return true;
    }

    _getProgressValue(quest, type, amount, params) {
        const old = this.questProgress[quest.id]?.current || 0;
        const maxTarget = quest.tiers ? quest.tiers[2].target : (quest.requirements?.[0]?.target || 1);

        if (type === 'reachReputation' || type === 'earnMoneySingleDay') {
            return Math.max(old, amount);
        } else if (type === 'noComplaintStreak') {
            return amount;
        } else if (type === 'surviveHuaqiang' || type === 'chengguanHideMagnet' || type === 'chengguanProfitAfterFine' || type === 'weatherNoCheat') {
            return Math.min(maxTarget, old + amount);
        } else if (type === 'encounterCustomerGroup') {
            return this._countEncounteredGroup(quest.requirementParam?.group || []);
        } else if (type === 'encounterMemeCount') {
            return this._countEncounteredMeme();
        } else if (type === 'chengguanAvoidStreak') {
            return amount;
        } else if (type === 'upgradeLevel') {
            return amount;
        } else {
            return Math.min(maxTarget, old + amount);
        }
    }

    _countEncounteredGroup(group) {
        if (!group || !Array.isArray(group)) return 0;
        let count = 0;
        for (const cid of group) {
            if (this.globalEncountered?.has(cid)) count++;
        }
        return count;
    }

    _countEncounteredMeme() {
        if (!this.globalEncountered) return 0;
        const memeIds = ['huaqiang', 'sidekickBlack', 'sidekickStrong', 'sidekickYoung', 'cook',
            'genghisChicken', 'jiege', 'liuHaizhu', 'zhugeliang', 'henry', 'fuehrer',
            'jinkela', 'sunxiaochuan', 'dailige', 'shenying', 'lubenwei', 'daoge',
            'laoba', 'huge', 'shiye'];
        let count = 0;
        for (const cid of memeIds) {
            if (this.globalEncountered.has(cid)) count++;
        }
        return count;
    }

    updateQuestProgress(type, params = {}) {
        if (typeof QUESTS === 'undefined') return;

        const amount = params.amount ?? 1;
        let changed = false;

        for (const id in QUESTS) {
            const quest = QUESTS[id];
            const progress = this.questProgress[id];
            if (!progress) continue;
            if (!this.isQuestAvailable(id)) continue;
            if (!this._questMatchesType(quest, type, params)) continue;

            const old = progress.current || 0;
            const newValue = this._getProgressValue(quest, type, amount, params);

            if (newValue !== old) {
                progress.current = newValue;
                changed = true;
            }
        }

        if (changed) this.checkQuestCompletion();
    }

    checkQuestCompletion() {
        if (typeof QUESTS === 'undefined') return;

        const newlyUnlocked = [];
        for (const id in QUESTS) {
            const quest = QUESTS[id];
            const progress = this.questProgress[id];
            if (!progress) continue;
            if (!this.isQuestAvailable(id)) continue;

            const current = progress.current || 0;
            const starClaimed = progress.starClaimed || [false, false, false];

            for (let i = 0; i < 3; i++) {
                if (starClaimed[i]) continue;
                const target = this._getQuestTarget(quest, i);
                if (current >= target) {
                    starClaimed[i] = true;
                    const tier = quest.tiers?.[i];
                    if (tier?.reward) {
                        this.money += tier.reward.money || 0;
                        this.reputation = Math.min(100, Math.max(0, this.reputation + (tier.reward.reputation || 0)));
                    }
                    newlyUnlocked.push({ quest, starIndex: i, tier });
                }
            }

            progress.starClaimed = starClaimed;
            // 三星全部完成，记为已完成任务
            if (starClaimed[2] && !this.completedQuests.has(id)) {
                this.completedQuests.add(id);
            }
        }

        if (newlyUnlocked.length > 0) {
            this.saveGame();
            if (typeof ui !== 'undefined' && ui.showToast) {
                for (const { quest, starIndex, tier } of newlyUnlocked) {
                    const starNames = ['铜星', '银星', '金星'];
                    const repText = tier?.reward?.reputation ? ` 声望+${tier.reward.reputation}` : '';
                    const moneyText = tier?.reward?.money ? ` ¥${tier.reward.money}` : '';
                    ui.showToast(`${quest.title} · ${starNames[starIndex]}达成！${moneyText}${repText}`, 'success');
                    if (ui.showAchievement) {
                        ui.showAchievement({
                            icon: quest.icon || '🏆',
                            title: quest.title,
                            desc: tier?.description || '',
                            reward: tier?.reward || {},
                            starIndex: starIndex
                        });
                    }
                }
            }
        }
    }

    getActiveQuests(limit = 5) {
        if (typeof QUESTS === 'undefined') return [];
        const categoryOrder = { main: 0, branch: 1, weather: 2, collection: 3 };
        const available = Object.values(QUESTS).filter(q => {
            if (this.completedQuests.has(q.id)) return false;
            return this.isQuestAvailable(q.id);
        });
        available.sort((a, b) => (categoryOrder[a.category] || 99) - (categoryOrder[b.category] || 99));
        return available.slice(0, limit);
    }

    isQuestAvailable(questId) {
        if (typeof QUESTS === 'undefined') return false;
        const quest = QUESTS[questId];
        if (!quest) return false;
        return quest.prerequisites.every(pid => this.completedQuests.has(pid));
    }

    startBusiness() {
        if (this.isBusinessOpen) return { success: false, message: '已经营业中了。' };
        if (this.gameOver) return { success: false, message: '游戏已结束，请重新开始。' };
        this.isBusinessOpen = true;
        this.customersServed = 0;
        this.todayProfit = 0;
        this.todayRevenue = 0;
        this.todayTransactions = [];
        this.todaySatisfaction = 0;
        this.todayComplaints = 0;
        this.todayHonestCount = 0;
        this.todayCheatCount = 0;
        this.combo = 0;
        this.timePeriodIndex = 0;
        this.totalFinesToday = 0;
        this.wasFinedToday = false;
        this.chengguanEvent = null;
        this._chengguanCooldownUntil = 0;
        this.selectedMelonType = null;
        this.selectedMelonWeight = 0;
        this.playerPrice = 0;
        this.customerDemand = null;
        this.generateWeather();
        // 剧情模式章节日：强制天气覆盖
        const config = this.getModeConfig();
        const chapter = config.storyMode && this.isStoryChapterDay() ? this.getCurrentStoryChapter() : null;
        if (chapter && chapter.event === 'rain') {
            this.weather = 'lightRain';
        }
        if (chapter && chapter.event === 'final') {
            this.weather = 'sunny';
        }
        this.generateMarketTrends();
        // 每天补充吸铁石（保底 initialMagnet + 升级加成）
        const magnetBase = GAME_CONFIG.initialMagnet;
        const magnetBonus = this.upgrades.magnetStock || 0;
        this.magnet = Math.max(this.magnet, magnetBase + magnetBonus);
        // 预生成当日顾客队列
        this._dayCustomerQueue = this._generateDayQueue();
        this.phase = 'idle';
        this.resetHuaqiangDialog();
        // 保存日初快照，用于华强事件/章节失败时重试
        this._storyDaySnapshot = {
            money: this.money,
            reputation: this.reputation,
            inventory: { ...this.inventory }
        };
        this.startChallengeTimer();
        return { success: true, message: MESSAGES.businessStarted, weather: this.weather };
    }

    generateMarketTrends() {
        this.marketTrends = {};
        const normalTypes = Object.keys(WATERMELONS).filter(t => t !== 'raw');
        // 每天 0~2 种瓜有价格波动
        const count = Math.floor(Math.random() * 3);
        const shuffled = [...normalTypes].sort(() => Math.random() - 0.5);
        for (let i = 0; i < count; i++) {
            const type = shuffled[i];
            // 涨跌幅度 -15% ~ +20%
            const trend = parseFloat((Math.random() * 0.35 - 0.15).toFixed(2));
            this.marketTrends[type] = trend;
        }
    }

    getMarketTrend(type) {
        return this.marketTrends[type] || 0;
    }

    endDay() {
        // 已收摊或游戏结束则不再重复结算
        if (!this.isBusinessOpen || this.phase === 'gameOver') {
            return null;
        }
        const dayProfit = this.todayProfit;
        const dayRevenue = this.todayRevenue;
        const dayCustomers = this.customersServed;
        const dayComplaints = this.todayComplaints;

        let bonus = 0;
        let penalty = 0;
        let extraMessage = '';

        // 每日目标奖励
        const goals = this.checkDailyGoals();
        const achievedGoals = goals.filter(g => g.achieved).length;
        if (achievedGoals === goals.length && goals.length > 0) {
            bonus = 50 + Math.floor(this.combo * 2);
            extraMessage = '所有目标达成，获得额外奖励！';
        } else if (achievedGoals >= 2) {
            bonus = 20;
            extraMessage = '大部分目标达成，获得小奖励。';
        }

        if (dayComplaints >= 2) {
            penalty = 10;
            this.reputation = Math.max(0, this.reputation - 8);
            extraMessage += (extraMessage ? ' ' : '') + '今天投诉太多，声望受损。';
        } else if (dayComplaints === 1) {
            this.reputation = Math.max(0, this.reputation - 3);
        }

        // 声望自然衰减：如果顾客太少，说明生意冷清，街坊们会慢慢忘记你
        if (dayCustomers < 3) {
            this.reputation = Math.max(0, this.reputation - 2);
            extraMessage += (extraMessage ? ' ' : '') + '今天客人太少，街坊们渐渐忘了你的瓜摊。';
        }

        // 每日损耗：普通瓜也有概率坏掉，生瓜损耗更高
        let spoiledCount = 0;
        for (const key in this.inventory) {
            const rate = key === 'raw' ? GAME_CONFIG.spoilageRate * 1.5 : GAME_CONFIG.spoilageRate;
            const spoil = Math.floor(this.inventory[key] * rate * Math.random());
            if (spoil > 0) {
                this.inventory[key] = Math.max(0, this.inventory[key] - spoil);
                spoiledCount += spoil;
            }
        }
        if (spoiledCount > 0) {
            extraMessage += (extraMessage ? ' ' : '') + `收摊时发现 ${spoiledCount} 个瓜不新鲜，只能扔了。`;
        }

        this.money += bonus - penalty;

        // 任务进度：单日利润与连续无投诉
        this.updateQuestProgress('earnMoneySingleDay', { amount: dayProfit });
        if (dayComplaints === 0 && dayCustomers > 0) {
            this.noComplaintStreak++;
        } else {
            this.noComplaintStreak = 0;
        }
        this.updateQuestProgress('noComplaintStreak', { amount: this.noComplaintStreak });
        this.updateQuestProgress('reachReputation', { amount: this.reputation });

        // 城管任务进度
        if (this.wasFinedToday && dayProfit > 0) {
            this.updateQuestProgress('chengguanProfitAfterFine', { amount: 1 });
        }
        if (this.upgrades.earlyWarning >= UPGRADES.earlyWarning.maxLevel &&
            this.upgrades.connections >= UPGRADES.connections.maxLevel &&
            this.upgrades.quickPack >= UPGRADES.quickPack.maxLevel &&
            this.upgrades.officialLicense >= UPGRADES.officialLicense.maxLevel) {
            this.updateQuestProgress('chengguanUpgradeAll', { amount: 1 });
        }

        const chapter = this.gameMode === 'story' ? this.getCurrentStoryChapter() : null;

        // 剧情模式：在重置状态之前先检查章节目标（需要 customersServed 和 todayProfit）
        let chapterCheck = null;
        if (this.gameMode === 'story' && chapter) {
            chapterCheck = this.checkStoryChapterGoals(chapter);
        }

        this.isBusinessOpen = false;
        this.currentCustomer = null;
        this.day++;
        this.maxDayReached = Math.max(this.maxDayReached, this.day);
        this.totalPlayedDays = Math.max(this.totalPlayedDays, this.day - 1);
        this.customersServed = 0;
        this.phase = 'idle';
        this.combo = 0;
        this.resetHuaqiangDialog();

        // 挑战模式：每天重置目标达成状态
        if (this.gameMode === 'challenge') {
            this._challengeMoneyAchieved = false;
            this._challengeReputationAchieved = false;
        }

        const summary = {
            success: true,
            message: `第${this.day - 1}天结束！进入第${this.day}天`,
            profit: dayProfit,
            revenue: dayRevenue,
            customers: dayCustomers,
            complaints: dayComplaints,
            bonus: bonus,
            penalty: penalty,
            spoiled: spoiledCount,
            extraMessage: extraMessage,
            reputation: this.reputation,
            goals: goals,
            transactions: this.todayTransactions,
            weather: this.weather,
            chapterId: chapter ? chapter.id : null,
            chapterGoals: chapterCheck ? chapterCheck.goals : null
        };

        // 记录该模式已到达的天数
        this.modeMaxDays[this.gameMode] = Math.max(this.modeMaxDays[this.gameMode] || 0, this.day);

        // 根据模式进度检查解锁
        if (this.checkModeUnlocks()) {
            this.saveGame();
        }

        // 挑战模式：每天目标未达标则直接失败；全部通关则胜利
        if (this.gameMode === 'challenge') {
            const config = this.getModeConfig();
            const goal = config.challengeGoals ? config.challengeGoals.find(g => g.day === this.day - 1) : null;
            if (goal && (this.money < goal.targetMoney || this.reputation < goal.targetReputation)) {
                this.gameOver = true;
                this.phase = 'gameOver';
                summary.challengeFailed = true;
            } else {
                // 判断是否通关（最后一天完成）
                const totalDays = config.challengeGoals ? config.challengeGoals.length : 5;
                if ((this.day - 1) >= totalDays) {
                    this.challengeVictory = true;
                    this.gameOver = true;
                    this.phase = 'gameOver';
                    summary.challengeVictory = true;
                }
            }
        }

        // 剧情模式：处理章节目标结果
        if (this.gameMode === 'story' && chapter && chapterCheck) {
            const storyConfig = this.getModeConfig();
            const allChapters = storyConfig.chapters;
            const isLastChapter = allChapters && allChapters.length > 0 && chapter.id === allChapters[allChapters.length - 1].id;
            if (!chapterCheck.success) {
                // 章节失败：撤销day递增，允许重试当天
                this.day--;
                summary.storyRetry = true;
                summary.storyRetryDay = this.day;
                summary.failedGoal = chapterCheck.failedGoal;
                this.isBusinessOpen = false;
                this.phase = 'idle';
            } else if (chapter.requires && (this.money < chapter.requires.money || this.reputation < chapter.requires.reputation)) {
                this.gameOver = true;
                this.phase = 'gameOver';
                this.storyFailure = true;
                summary.storyFailed = true;
                summary.failedRequirement = chapter.requires;
            } else if (isLastChapter) {
                this.storyVictory = true;
                this.gameOver = true;
                this.phase = 'gameOver';
                summary.storyVictory = true;
            }
        }

        if (summary.storyRetry) {
            // 重试天不保存、不推进天数记录
            return summary;
        }

        // 计算每日评级
        try {
            summary.rating = this.calculateDayRating(summary);
            console.log('[Rating] Day', this.day - 1, 'rating:', summary.rating, 'profit:', summary.profit, 'mode:', this.gameMode);
        } catch (e) {
            console.error('[Rating] calculateDayRating error:', e);
            summary.rating = { grade: '?', label: '未知', color: '#888', icon: 'neutral' };
        }

        this.saveGame();
        return summary;
    }

    calculateDayRating(summary) {
        const profit = summary.profit || 0;
        const complaints = summary.complaints || 0;
        const customers = summary.customers || 0;
        const maxCustomers = this.getMaxCustomersPerDay();
        const config = this.getModeConfig();

        // 获取利润目标
        let profitTarget = 40; // 默认经典模式
        if (this.gameMode === 'challenge' && config.challengeGoals) {
            const goal = config.challengeGoals.find(g => g.day === this.day - 1);
            profitTarget = goal ? (goal.targetMoney - this.money + profit) : 40;
        } else if (this.gameMode === 'story') {
            const chapter = config.chapters?.find(ch => ch.day === this.day - 1 || ch.day === this.day);
            if (chapter && chapter.goals) {
                const profitGoal = chapter.goals.find(g => g.id === 'profit');
                if (profitGoal) profitTarget = profitGoal.target;
            }
        }

        // 评级逻辑
        const profitRatio = profitTarget > 0 ? profit / profitTarget : 1;

        if (profitRatio >= 2.0 && complaints === 0 && customers >= maxCustomers) {
            return { grade: 'S', label: '传奇', color: '#FFD740', icon: 'star' };
        } else if (profitRatio >= 1.0 && complaints === 0) {
            return { grade: 'A', label: '优秀', color: '#69F0AE', icon: 'check' };
        } else if (profitRatio >= 1.0) {
            return { grade: 'B', label: '良好', color: '#42A5F5', icon: 'confirm' };
        } else if (profitRatio >= 0.5) {
            return { grade: 'C', label: '一般', color: '#FFB74D', icon: 'neutral' };
        } else {
            return { grade: 'D', label: '糟糕', color: '#EF5350', icon: 'cross' };
        }
    }

    advanceDayInEndless() {
        // 无尽模式下不弹结算，自动进入下一天并继续营业
        this.totalPlayedDays++;
        this.day++;
        this.customersServed = 0;
        this.todayProfit = 0;
        this.todayRevenue = 0;
        this.todayTransactions = [];
        this.todaySatisfaction = 0;
        this.todayComplaints = 0;
        this.todayHonestCount = 0;
        this.todayCheatCount = 0;
        this.totalFinesToday = 0;
        this.wasFinedToday = false;
        this.combo = 0;
        this.resetHuaqiangDialog();
        this.generateWeather();

        // 重新应用无尽缩放
        const config = this.getModeConfig();
        if (config.endless && config.scaling) {
            this.endlessCustomerBonus = (config.scaling.customerFlowIncreasePerDay || 0) * (this.totalPlayedDays - 1);
            this.endlessChengguanBonus = (config.scaling.chengguanChanceIncreasePerDay || 0) * (this.totalPlayedDays - 1);
        }

        // 推送一个轻量提示给 UI
        if (typeof ui !== 'undefined' && ui.showToast) {
            ui.showToast(`进入第 ${this.day} 天，客流与巡查压力提升`, 'info');
        }
        // 无尽模式自动补货
        this.restock();
        this.modeMaxDays[this.gameMode] = Math.max(this.modeMaxDays[this.gameMode] || 0, this.day);
        if (this.checkModeUnlocks()) {
            this.saveGame();
        } else {
            this.saveGame();
        }
    }

    checkDailyGoals() {
        const config = this.getModeConfig();
        if (config.dailyGoalEnabled === false) return [];

        // 挑战模式使用独立的硬指标
        if (this.gameMode === 'challenge' && config.challengeGoals) {
            const goal = config.challengeGoals.find(g => g.day === this.day);
            if (goal) {
                return [
                    { id: 'challengeMoney', name: '今日资金目标', target: goal.targetMoney, unit: '¥', current: this.money, achieved: this.money >= goal.targetMoney },
                    { id: 'challengeReputation', name: '今日声望目标', target: goal.targetReputation, unit: '', current: this.reputation, achieved: this.reputation >= goal.targetReputation }
                ];
            }
        }

        return DAILY_GOALS.map(goal => {
            let current = 0;
            let achieved = false;
            if (goal.id === 'profit') {
                current = this.todayProfit;
                achieved = current >= goal.target;
            } else if (goal.id === 'customers') {
                current = this.customersServed;
                achieved = current >= Math.min(goal.target, this.getMaxCustomersPerDay());
            } else if (goal.id === 'reputation') {
                current = this.reputation;
                achieved = current >= goal.target;
            }
            return { ...goal, current, achieved };
        });
    }

    checkStoryChapterGoals(chapter) {
        if (!chapter || !chapter.goals) return { success: true, failedGoal: null, goals: [] };
        const checked = chapter.goals.map(g => {
            let current = 0;
            let achieved = false;
            if (g.id === 'serve') {
                current = this.customersServed;
                achieved = current >= g.target;
            } else if (g.id === 'profit') {
                current = this.todayProfit;
                achieved = current >= g.target;
            } else if (g.id === 'reputation') {
                current = this.reputation;
                achieved = current >= g.target;
            }
            return { ...g, current, achieved };
        });
        const failed = checked.find(g => !g.achieved);
        return { success: !failed, failedGoal: failed || null, goals: checked };
    }

    _getRestockRng() {
        // 用当日日期 + 模式作为种子，确保同一日内价格一致
        const seed = this.totalPlayedDays * 31 + (this.gameMode ? this.gameMode.length : 0) * 7 + 13;
        return mulberry32(seed);
    }

    getRestockCost() {
        const safeStock = this.upgrades.largeStock ? 7 : 5;
        const rawSafeStock = this.upgrades.magnetStock ? 4 + this.upgrades.magnetStock : 3;
        let totalCost = 0;
        const rng = this._getRestockRng();
        for (const key in WATERMELONS) {
            const current = this.inventory[key] || 0;
            const target = key === 'raw' ? rawSafeStock : safeStock;
            const need = Math.max(0, target - current);
            if (need <= 0) continue;
            const baseCost = WATERMELONS[key].cost;
            // 市场价格每日波动 ±15%
            const fluctuation = 0.85 + rng() * 0.3;
            totalCost += Math.ceil(baseCost * need * fluctuation);
        }
        return totalCost;
    }

    restock() {
        const safeStock = this.upgrades.largeStock ? 7 : 5;
        const rawSafeStock = this.upgrades.magnetStock ? 4 + this.upgrades.magnetStock : 3;
        let totalCost = 0;
        let added = {};
        const rng = this._getRestockRng();

        for (const key in WATERMELONS) {
            const current = this.inventory[key] || 0;
            const target = key === 'raw' ? rawSafeStock : safeStock;
            const need = Math.max(0, target - current);
            if (need <= 0) continue;
            const baseCost = WATERMELONS[key].cost;
            const fluctuation = 0.85 + rng() * 0.3;
            const cost = Math.ceil(baseCost * need * fluctuation);
            totalCost += cost;
            added[key] = need;
        }

        if (this.money >= totalCost) {
            this.money -= totalCost;
            for (const key in added) {
                this.inventory[key] = (this.inventory[key] || 0) + added[key];
            }
            this.saveGame();
            return { success: true, message: `进货成功！花费 ¥${totalCost}`, added, totalCost };
        } else {
            return { success: false, message: MESSAGES.notEnoughMoney };
        }
    }

    // 获取某瓜种的今日波动单价
    getMelonUnitPrice(melonId) {
        const melon = WATERMELONS[melonId];
        if (!melon) return 0;
        const rng = this._getRestockRng();
        const fluctuation = 0.85 + rng() * 0.3;
        return Math.ceil(melon.cost * fluctuation);
    }

    // 获取所有瓜种的进货信息（当前库存、安全库存、单价）
    getAllMelonRestockInfo() {
        const safeStock = this.upgrades.largeStock ? 7 : 5;
        const rawSafeStock = this.upgrades.magnetStock ? 4 + this.upgrades.magnetStock : 3;
        const unlockedMelons = this.getUnlockedMelons();
        const info = {};
        for (const key in WATERMELONS) {
            if (!unlockedMelons.includes(key) && key !== 'raw') continue;
            const current = this.inventory[key] || 0;
            const target = key === 'raw' ? rawSafeStock : safeStock;
            const need = Math.max(0, target - current);
            const unitPrice = this.getMelonUnitPrice(key);
            info[key] = {
                name: WATERMELONS[key].name,
                current,
                target,
                need,
                unitPrice,
                color: WATERMELONS[key].color,
                stripeColor: WATERMELONS[key].stripeColor
            };
        }
        return info;
    }

    // 按指定数量进货（restockMap: { melonId: quantity }）
    restockMelons(restockMap) {
        let totalCost = 0;
        const added = {};
        for (const key in restockMap) {
            const qty = restockMap[key];
            if (qty <= 0) continue;
            const unitPrice = this.getMelonUnitPrice(key);
            const cost = unitPrice * qty;
            totalCost += cost;
            added[key] = qty;
        }
        if (totalCost <= 0) {
            return { success: false, message: '未选择任何瓜种' };
        }
        if (this.money >= totalCost) {
            this.money -= totalCost;
            for (const key in added) {
                this.inventory[key] = (this.inventory[key] || 0) + added[key];
            }
            this.saveGame();
            return { success: true, message: `进货成功！花费 ¥${totalCost}`, added, totalCost };
        } else {
            return { success: false, message: MESSAGES.notEnoughMoney };
        }
    }

    // 顾客根据偏好自动选择瓜种
    pickCustomerMelon(customer) {
        let pool = customer.preferredTypes || ['normal'];
        // 如果偏好瓜没库存，从所有有库存的瓜里选
        const available = pool.filter(t => this.inventory[t] > 0);
        if (available.length > 0) {
            return available[Math.floor(Math.random() * available.length)];
        }
        const allAvailable = Object.keys(WATERMELONS).filter(t => t !== 'raw' && this.inventory[t] > 0);
        if (allAvailable.length > 0) {
            return allAvailable[Math.floor(Math.random() * allAvailable.length)];
        }
        return 'normal';
    }

    getUpcomingCustomers(count) {
        if (!this._dayCustomerQueue) return [];
        return this._dayCustomerQueue.slice(0, count).map(t => CUSTOMERS[t]).filter(Boolean);
    }

    _generateDayQueue() {
        const max = this.getMaxCustomersPerDay();
        const queue = [];
        const config = this.getModeConfig();

        for (let i = 0; i < max; i++) {
            let pool = [...this.customerPool];
            // 根据声望调整顾客池
            if (this.reputation < 30) {
                pool.push('auntie', 'sidekickBlack');
            }
            if (this.reputation > 70) {
                pool.push('oldSpectator', 'cyclist');
            }
            const type = pool[Math.floor(Math.random() * pool.length)];
            queue.push(type);
        }
        return queue;
    }

    nextCustomer() {
        const config = this.getModeConfig();

        if (this.customersServed >= this.getMaxCustomersPerDay()) {
            if (config.endless) {
                // 无尽模式自动进入下一天
                this.advanceDayInEndless();
            } else {
                this.phase = 'dayEnd';
                return null;
            }
        }

        // 剧情模式章节日强制事件
        const chapter = config.storyMode && this.isStoryChapterDay() ? this.getCurrentStoryChapter() : null;
        const forceHuaqiang = chapter && (chapter.event === 'huaqiang' || chapter.event === 'huaqiang2' || chapter.event === 'final') && !this.isHuaqiangEvent;
        const forceChengguan = chapter && (chapter.event === 'chengguan' || chapter.event === 'final') && !this.forcedChengguanPending;
        if (forceChengguan) {
            this.forcedChengguanPending = true;
        }

        // 剧情模式：竞争对手章节 - 降低基础客流
        if (chapter && chapter.event === 'competition') {
            this._competitionDebuff = true;
        } else {
            this._competitionDebuff = false;
        }

        const isHuaqiang = forceHuaqiang || (config.storyMode !== true && config.huaqiangEnabled !== false && Math.random() < GAME_CONFIG.huaqiangChance && !this.isHuaqiangEvent);

        // 新手保护：前2天不触发华强事件（剧情强制除外）
        const isNewbieDay = this.day <= 2 && !forceHuaqiang;

        if (isHuaqiang && !isNewbieDay) {
            this.currentCustomer = { ...CUSTOMERS.huaqiang };
            this.isHuaqiangEvent = true;
            this.forcedStoryEvent = null;
            this.phase = 'huaqiangIncoming';
            this.specialEvent = null;
            return this.currentCustomer;
        }

        // 从预生成队列取下一个顾客
        let randomType = 'cyclist';
        if (this._dayCustomerQueue && this._dayCustomerQueue.length > 0) {
            randomType = this._dayCustomerQueue.shift();
        }
        const customerTemplate = CUSTOMERS[randomType];
        if (!customerTemplate) {
            this.currentCustomer = { ...CUSTOMERS.cyclist };
        } else {
            this.currentCustomer = { ...customerTemplate };
        }

        // 触发特殊事件
        this.specialEvent = this.rollSpecialEvent();
        this.bargainDiscount = 0;
        this.pendingDouble = false;

        if (this.specialEvent === 'bulk') {
            this.pendingDouble = true;
        } else if (this.specialEvent === 'bargain') {
            this.bargainDiscount = 0.15 + Math.random() * 0.15;
        }

        this.phase = 'customerIncoming';
        return this.currentCustomer;
    }

    rollSpecialEvent() {
        const events = Object.values(SPECIAL_EVENTS || {});
        const weather = WEATHER_TYPES[this.weather];
        const weatherExtra = weather ? (weather.specialEventChance || 0) : 0;
        const roll = Math.random();

        // 天气带来的额外特殊事件概率
        if (weatherExtra > 0 && roll < weatherExtra) {
            const randomEvent = events[Math.floor(Math.random() * events.length)];
            return randomEvent ? randomEvent.id : null;
        }

        let cumulative = weatherExtra;
        for (const ev of events) {
            cumulative += ev.chance;
            if (roll < cumulative) {
                return ev.id;
            }
        }
        return null;
    }

    getSpecialEventInfo() {
        if (!this.specialEvent || !SPECIAL_EVENTS) return null;
        return SPECIAL_EVENTS[this.specialEvent];
    }

    customerArrived() {
        if (this.currentCustomer) {
            this.updateQuestProgress('encounterCustomer', { customer: this.currentCustomer.id });
            if (!this.globalEncountered.has(this.currentCustomer.id)) {
                this.globalEncountered.add(this.currentCustomer.id);
                this.saveGlobalData();
            }
        }

        if (this.isHuaqiangEvent && this.currentCustomer && this.currentCustomer.id === 'huaqiang') {
            this.phase = 'huaqiangDialog';
            return;
        }

        this.customerDemand = this.getCustomerDemand();
        if (this.customerDemand && this.customerDemand.melonType) {
            this.customerChoice = this.customerDemand.melonType;
        }
        this.phase = 'customerOrder';
    }

    // 玩家决定诚实或作弊
    playerDecide(action) {
        if (this.phase !== 'ordering') {
            return { success: false, message: '现在还不能决定。' };
        }

        if (action === 'honest') {
            if (this.inventory[this.customerChoice] <= 0) {
                return { success: false, message: `没有 ${WATERMELONS[this.customerChoice].name} 了！` };
            }
            this.playerChoice = 'honest';
            this.phase = 'weighing';
            return { success: true, action: 'honest', type: this.customerChoice };
        }

        if (action === 'cheat') {
            if (this.inventory['raw'] <= 0) {
                return { success: false, message: '没有生瓜蛋子了！' };
            }
            this.playerChoice = 'cheat';
            this.phase = 'weighingMelon';
            return { success: true, action: 'cheat', type: 'raw' };
        }

        return { success: false, message: '无效的操作。' };
    }

    // 兼容旧接口：直接选瓜（华强事件仍可能用到）
    selectMelon(melonType) {
        if (this.phase === 'huaqiangSelecting') {
            return this.huaqiangSelectMelon(melonType);
        }
        if (this.phase !== 'ordering') {
            return { success: false, message: '现在不能选瓜。' };
        }
        if (melonType === 'raw') {
            return this.playerDecide('cheat');
        }
        if (melonType === this.customerChoice) {
            return this.playerDecide('honest');
        }
        return { success: false, message: '顾客没要这个瓜。' };
    }

    huaqiangSelectMelon(melonType) {
        if (this.phase !== 'huaqiangSelecting') {
            return { success: false, message: '现在不能给华强选瓜。' };
        }

        if (melonType === 'raw') {
            if (this.inventory['raw'] <= 0) {
                return { success: false, message: '没有生瓜蛋子了！' };
            }
            this.customerChoice = 'raw';
            this.playerChoice = 'cheat';
        } else {
            if (this.inventory[melonType] <= 0) {
                return { success: false, message: MESSAGES.notEnoughStock };
            }
            this.customerChoice = melonType;
            this.playerChoice = 'honest';
        }
        // 华强事件中保持专属阶段，防止玩家跳过剧情直接点确认交易
        this.phase = 'huaqiangWeighing';
        return { success: true, type: this.customerChoice, action: this.playerChoice };
    }

    generateWeight() {
        let baseWeight = 3 + Math.random() * 5;
        if (this.pendingDouble) {
            baseWeight *= 1.6;
        }
        this.currentWeight = parseFloat(baseWeight.toFixed(2));
        return this.currentWeight;
    }

    calculatePrice() {
        const chosenType = this.customerChoice || 'normal';
        const pricePerJin = WATERMELONS[chosenType].pricePerJin;

        let finalWeight = this.currentWeight;
        if (this.magnetActive) {
            finalWeight = this.currentWeight * 1.3;
        }

        const weatherMultiplier = this.getWeatherMultiplier();
        const marketTrend = 1 + this.getMarketTrend(chosenType);
        const weather = WEATHER_TYPES[this.weather];
        const sensitivityMod = weather ? (weather.priceSensitivityMod || 1) : 1;
        // 价格敏感度越低，顾客越能接受稍高的价格
        const sensitivityMultiplier = 1 + (1 - sensitivityMod) * 0.5;
        let price = finalWeight * pricePerJin * weatherMultiplier * marketTrend * sensitivityMultiplier;

        // 吸铁石双重涨价：重量增30% + 额外加价15%
        if (this.magnetActive) {
            price *= 1.15;
        }

        // 大客户按 1.6 倍重量计价
        if (this.pendingDouble) {
            price *= 1.6;
        }

        // 砍价折扣
        if (this.bargainDiscount > 0) {
            price *= (1 - this.bargainDiscount);
        }

        this.currentPrice = Math.round(price * 100) / 100;
        return { weight: finalWeight, price: this.currentPrice };
    }

    useMagnet() {
        if (this.magnet > 0) {
            this.magnetActive = true;
            this.magnet--;
            this.updateQuestProgress('useMagnet', { amount: 1 });
            return { success: true, message: MESSAGES.magnetUsed };
        } else {
            return { success: false, message: '没有吸铁石了！' };
        }
    }

    // 快速服务小费：耐心剩余 70% 以上且诚实交易时获得
    applyQuickServeTip(patiencePct) {
        if (this.playerChoice !== 'honest' || patiencePct < 0.7) {
            return 0;
        }
        const tipRate = 0.08 + (patiencePct - 0.7) * 0.2;
        const tip = Math.max(2, Math.floor(this.currentPrice * tipRate));
        this.money += tip;
        this.todayProfit += tip;
        return tip;
    }

    checkTransaction() {
        const actualType = this.playerChoice === 'honest' ? (this.customerChoice || 'normal') : 'raw';
        const isRaw = actualType === 'raw';

        // 质检员事件：必被发现作弊
        if (this.specialEvent === 'inspector' && (isRaw || this.magnetActive)) {
            return { success: false, foundRaw: isRaw, foundMagnet: this.magnetActive, isInspector: true };
        }

        if (this.currentCustomer && this.currentCustomer.mustFindCheat) {
            if (isRaw || this.magnetActive) {
                return { success: false, foundRaw: isRaw, foundMagnet: this.magnetActive, isHuaqiang: true };
            }
        }

        const customerId = this.currentCustomer ? this.currentCustomer.id : 'unknown';
        const memoryCount = this.customerMemory[customerId] || 0;
        const baseSuspicion = this.currentCustomer ? this.currentCustomer.suspicion : 0.3;
        // 每成功欺骗过该类型顾客一次，后续被发现概率 +6%，最多叠加到接近必被发现
        const suspicion = Math.min(0.95, baseSuspicion + memoryCount * 0.06);
        const randomChance = Math.random();

        if (isRaw && randomChance < suspicion) {
            return { success: false, foundRaw: true, foundMagnet: false, isHuaqiang: false };
        }

        if (this.magnetActive && randomChance < suspicion * 0.2) {
            return { success: false, foundRaw: false, foundMagnet: true, isHuaqiang: false };
        }

        return { success: true, foundRaw: false, foundMagnet: false };
    }

    completePricedTransaction(judgementResult) {
        if (judgementResult.accept) {
            const actualType = this.selectedMelonType;
            const melonData = WATERMELONS[actualType];
            const cost = melonData.cost;
            const profit = this.playerPrice - cost;

            this.money += this.playerPrice;
            this.inventory[actualType]--;
            this.customersServed++;

            const isHonest = actualType !== 'raw' && !this.magnetActive;
            const repReward = GAME_CONFIG.reputationReward + (this.upgrades.reputationBoost || 0);
            this.reputation = Math.min(100, this.reputation + repReward);

            this.todayProfit += profit;
            this.todayRevenue += this.playerPrice;
            this.todaySatisfaction += 1;
            if (isHonest) {
                this.todayHonestCount++;
            } else {
                this.todayCheatCount++;
            }

            const now = Date.now();
            const timeSinceLast = (now - this.lastServeTime) / 1000;
            if (isHonest && timeSinceLast < GAME_CONFIG.comboTimeout) {
                this.combo++;
                if (this.combo >= 3) {
                    const comboBonus = Math.min(this.combo, 10) * 2;
                    this.todayProfit += comboBonus;
                    this.money += comboBonus;
                }
            } else {
                this.combo = isHonest ? 1 : 0;
            }
            this.lastServeTime = now;

            this.todayTransactions.push({
                customer: this.currentCustomer?.name || '顾客',
                type: actualType,
                price: this.playerPrice,
                profit: profit + (this.combo >= 3 ? Math.min(this.combo, 10) * 2 : 0),
                success: true,
                honest: isHonest
            });

            this.totalEarnedMoney += Math.max(0, profit);
            this.updateQuestProgress('serveCustomers', { amount: 1 });
            this.updateQuestProgress('sellMelon', { amount: 1 });
            this.updateQuestProgress('sellMelonType', { melon: actualType, amount: 1 });
            this.updateQuestProgress('weatherSales', { weather: this.weather, timePeriod: this.getCurrentTimePeriod()?.name, amount: 1 });
            this.updateQuestProgress('earnMoney', { amount: Math.max(0, profit) });
            this.updateQuestProgress('reachReputation', { amount: this.reputation });
            if (!isHonest) {
                this.updateQuestProgress('cheatSuccess', { amount: 1, weather: this.weather });
                this.updateQuestProgress('weatherNoCheat', { weather: this.weather, amount: 1 });
                const cid = this.currentCustomer?.id || 'unknown';
                this.customerMemory[cid] = (this.customerMemory[cid] || 0) + 1;
            }
            if (this.currentCustomer?.id === 'huaqiang') {
                this.updateQuestProgress('surviveHuaqiang', { success: true });
            }

            this.magnetActive = false;
            this.playerChoice = null;
            this.selectedMelonType = null;
            this.selectedMelonWeight = 0;
            this.playerPrice = 0;
            this.customerDemand = null;
            this.phase = 'leaving';

            return {
                success: true,
                profit: profit,
                combo: this.combo,
                message: MESSAGES.success
            };
        } else {
            if (judgementResult.isHuaqiang) {
                this.gameOver = true;
                this.phase = 'gameOver';
                this.selectedMelonType = null;
                this.selectedMelonWeight = 0;
                this.playerPrice = 0;
                this.customerDemand = null;
                return { success: false, isGameOver: true, message: MESSAGES.gameOver };
            }

            if (judgementResult.foundRaw) {
                const actualType = 'raw';
                this.inventory[actualType]--;
                this.reputation = Math.max(0, this.reputation - 20);
                this.customersServed++;
                this.todayComplaints += 1;
                this.todayProfit -= WATERMELONS[actualType].cost;
                this.todayTransactions.push({
                    customer: this.currentCustomer?.name || '顾客',
                    type: actualType,
                    price: 0,
                    profit: -WATERMELONS[actualType].cost,
                    success: false
                });
            }

            if (judgementResult.foundMagnet) {
                this.customersServed++;
                this.reputation = Math.max(0, this.reputation - 10);
                this.money = Math.max(0, this.money - this.playerPrice);
                this.todayComplaints += 1;
                this.todayProfit -= this.playerPrice;
                this.todayTransactions.push({
                    customer: this.currentCustomer?.name || '顾客',
                    type: this.selectedMelonType || 'normal',
                    price: -this.playerPrice,
                    profit: -this.playerPrice,
                    success: false
                });
            }

            if (judgementResult.isInspector) {
                this.customersServed++;
                this.reputation = Math.max(0, this.reputation - 25);
                this.money = Math.max(0, this.money - 50);
                this.todayComplaints += 2;
                this.todayProfit -= 50;
                this.todayTransactions.push({
                    customer: this.currentCustomer?.name || '顾客',
                    type: this.selectedMelonType || 'normal',
                    price: -50,
                    profit: -50,
                    success: false
                });
            }

            if (judgementResult.wrongType) {
                this.customersServed++;
                const repPenalty = 8;
                this.reputation = Math.max(0, this.reputation - repPenalty);
                this.todayComplaints += 1;
                this.combo = 0;
                this.todayTransactions.push({
                    customer: this.currentCustomer?.name || '顾客',
                    type: this.selectedMelonType || 'normal',
                    price: 0,
                    profit: 0,
                    success: false,
                    reason: 'wrongType'
                });
            }

            if (!judgementResult.foundRaw && !judgementResult.foundMagnet && !judgementResult.isInspector && !judgementResult.wrongType) {
                this.customersServed++;
                this.todayTransactions.push({
                    customer: this.currentCustomer?.name || '顾客',
                    type: this.selectedMelonType || 'normal',
                    price: 0,
                    profit: 0,
                    success: false,
                    reason: 'priceTooHigh'
                });
            }

            this.combo = 0;
            this.magnetActive = false;
            this.playerChoice = null;
            this.selectedMelonType = null;
            this.selectedMelonWeight = 0;
            this.playerPrice = 0;
            this.customerDemand = null;
            this.phase = 'leaving';

            let message = '顾客不满意，走了。';
            if (judgementResult.foundRaw) message = MESSAGES.rawFound;
            else if (judgementResult.foundMagnet) message = '顾客发现了秤有问题！';
            else if (judgementResult.isInspector) message = '被市场监管人员发现作弊！';
            else if (judgementResult.wrongType) message = '顾客要的不是这种瓜。';
            else if (judgementResult.priceRatio > 1) message = '顾客觉得太贵了。';

            return {
                success: false,
                isGameOver: false,
                message: message
            };
        }
    }

    completeTransaction(result) {
        if (result.success) {
            const actualType = this.playerChoice === 'honest' ? (this.customerChoice || 'normal') : 'raw';
            const melonData = WATERMELONS[actualType];
            const cost = melonData.cost;
            const profit = this.currentPrice - cost;

            this.money += this.currentPrice;
            this.inventory[actualType]--;
            this.customersServed++;

            const repReward = GAME_CONFIG.reputationReward + (this.upgrades.reputationBoost || 0);
            this.reputation = Math.min(100, this.reputation + repReward);

            this.todayProfit += profit;
            this.todayRevenue += this.currentPrice;
            this.todaySatisfaction += 1;
            if (this.playerChoice === 'honest') {
                this.todayHonestCount++;
            } else {
                this.todayCheatCount++;
            }

            // 连击系统
            const now = Date.now();
            const timeSinceLast = (now - this.lastServeTime) / 1000;
            if (this.playerChoice === 'honest' && timeSinceLast < GAME_CONFIG.comboTimeout) {
                this.combo++;
                if (this.combo >= 3) {
                    const comboBonus = Math.min(this.combo, 10) * 2;
                    this.todayProfit += comboBonus;
                    this.money += comboBonus;
                }
            } else {
                this.combo = this.playerChoice === 'honest' ? 1 : 0;
            }
            this.lastServeTime = now;

            this.todayTransactions.push({
                customer: this.currentCustomer?.name || '顾客',
                type: actualType,
                price: this.currentPrice,
                profit: profit + (this.combo >= 3 ? Math.min(this.combo, 10) * 2 : 0),
                success: true,
                honest: this.playerChoice === 'honest'
            });

            // 任务进度更新
            this.totalEarnedMoney += Math.max(0, profit);
            this.updateQuestProgress('serveCustomers', { amount: 1 });
            this.updateQuestProgress('sellMelon', { amount: 1 });
            this.updateQuestProgress('sellMelonType', { melon: actualType, amount: 1 });
            this.updateQuestProgress('weatherSales', { weather: this.weather, timePeriod: this.getCurrentTimePeriod()?.name, amount: 1 });
            this.updateQuestProgress('earnMoney', { amount: Math.max(0, profit) });
            this.updateQuestProgress('reachReputation', { amount: this.reputation });
            if (this.playerChoice === 'cheat') {
                this.updateQuestProgress('cheatSuccess', { amount: 1, weather: this.weather });
                this.updateQuestProgress('weatherNoCheat', { weather: this.weather, amount: 1 });
                // 记录熟客记忆：同一类顾客被骗多了会更警惕
                const cid = this.currentCustomer?.id || 'unknown';
                this.customerMemory[cid] = (this.customerMemory[cid] || 0) + 1;
            }
            if (this.currentCustomer?.id === 'huaqiang') {
                this.updateQuestProgress('surviveHuaqiang', { success: true });
            }

            this.magnetActive = false;
            this.playerChoice = null;
            this.phase = 'leaving';

            return {
                success: true,
                profit: profit,
                combo: this.combo,
                message: MESSAGES.success
            };
        } else {
            if (result.isHuaqiang) {
                this.gameOver = true;
                this.phase = 'gameOver';
                return { success: false, isGameOver: true, message: MESSAGES.gameOver };
            }

            if (result.foundRaw) {
                const actualType = 'raw';
                this.inventory[actualType]--;
                this.reputation = Math.max(0, this.reputation - 20);
                this.customersServed++;
                this.todayComplaints += 1;
                this.todayProfit -= WATERMELONS[actualType].cost;
                this.todayTransactions.push({
                    customer: this.currentCustomer?.name || '顾客',
                    type: actualType,
                    price: 0,
                    profit: -WATERMELONS[actualType].cost,
                    success: false
                });
            }

            if (result.foundMagnet) {
                this.reputation = Math.max(0, this.reputation - 10);
                this.money = Math.max(0, this.money - this.currentPrice);
                this.todayComplaints += 1;
                this.todayProfit -= this.currentPrice;
                this.todayTransactions.push({
                    customer: this.currentCustomer?.name || '顾客',
                    type: this.customerChoice || 'normal',
                    price: -this.currentPrice,
                    profit: -this.currentPrice,
                    success: false
                });
            }

            if (result.isInspector) {
                this.reputation = Math.max(0, this.reputation - 25);
                this.money = Math.max(0, this.money - 50);
                this.todayComplaints += 2;
                this.todayProfit -= 50;
                this.todayTransactions.push({
                    customer: this.currentCustomer?.name || '顾客',
                    type: this.customerChoice || 'normal',
                    price: -50,
                    profit: -50,
                    success: false
                });
            }

            this.combo = 0;
            this.magnetActive = false;
            this.playerChoice = null;
            this.phase = 'leaving';

            return {
                success: false,
                isGameOver: false,
                message: result.foundRaw ? MESSAGES.rawFound : (result.isInspector ? '被市场监管人员发现作弊！' : '顾客发现了秤有问题！')
            };
        }
    }

    // 顾客等太久离开
    customerLeaveByPatience() {
        this.reputation = Math.max(0, this.reputation - 5);
        this.todayComplaints += 1;
        this.customersServed++;
        this.combo = 0;
        this.todayTransactions.push({
            customer: this.currentCustomer?.name || '顾客',
            type: this.customerChoice || 'normal',
            price: 0,
            profit: 0,
            success: false,
            leftByPatience: true
        });
        this.magnetActive = false;
        this.playerChoice = null;
        this.selectedMelonType = null;
        this.selectedMelonWeight = 0;
        this.playerPrice = 0;
        this.customerDemand = null;
        this.phase = 'leaving';
        return { success: false, message: '顾客等得不耐烦走了。' };
    }

    nextHuaqiangDialog(targetIndex) {
        if (typeof targetIndex === 'number' && targetIndex >= 0 && targetIndex < HUAQIANG_DIALOG_FLOW.length) {
            this.huaqiangDialogIndex = targetIndex;
        }
        if (this.huaqiangDialogIndex < HUAQIANG_DIALOG_FLOW.length) {
            const dialog = HUAQIANG_DIALOG_FLOW[this.huaqiangDialogIndex];
            this.huaqiangDialogIndex++;
            return dialog;
        }
        return null;
    }

    resetHuaqiangDialog() {
        this.huaqiangDialogIndex = 0;
        this.isHuaqiangEvent = false;
    }

    // ===== 暂停 / 恢复 =====
    pause() {
        this.paused = true;
        if (this.gameMode === 'challenge' && this.challengeStartTime && !this._challengePausedAt) {
            this._challengePausedAt = Date.now();
        }
    }

    resume() {
        this.paused = false;
        if (this.gameMode === 'challenge' && this._challengePausedAt) {
            this.challengeStartTime += (Date.now() - this._challengePausedAt);
            this._challengePausedAt = null;
        }
    }

    // ===== 升级系统 =====
    getUpgradeCost(upgradeId) {
        const upgrade = UPGRADES[upgradeId];
        if (!upgrade) return Infinity;
        const level = this.upgrades[upgradeId] || 0;
        return Math.round(upgrade.baseCost * Math.pow(1.6, level));
    }

    buyUpgrade(upgradeId) {
        const upgrade = UPGRADES[upgradeId];
        if (!upgrade) return { success: false, message: '升级不存在。' };

        const level = this.upgrades[upgradeId] || 0;
        if (level >= upgrade.maxLevel) {
            return { success: false, message: '已满级。' };
        }

        const cost = this.getUpgradeCost(upgradeId);
        if (this.money < cost) {
            return { success: false, message: MESSAGES.notEnoughMoney };
        }

        // 瓜种解锁前置条件检查
        if (upgrade.type === 'unlock' && upgrade.melonId) {
            const melon = WATERMELONS[upgrade.melonId];
            if (melon && melon.unlockDay && this.day < melon.unlockDay) {
                return { success: false, message: `需要第 ${melon.unlockDay} 天才能解锁 ${melon.name}。` };
            }
        }

        this.money -= cost;
        this.upgrades[upgradeId] = level + 1;
        this.updateQuestProgress('upgradeLevel', { amount: 1 });

        // 瓜种解锁：添加初始库存
        if (upgrade.type === 'unlock' && upgrade.melonId) {
            const melonName = WATERMELONS[upgrade.melonId]?.name || '新品种';
            this.inventory[upgrade.melonId] = (this.inventory[upgrade.melonId] || 0) + 3;
            this.saveGame();
            return {
                success: true,
                message: `${melonName} 解锁成功！已补充 3 个初始库存。`,
                upgrade,
                newLevel: level + 1,
                unlockedMelon: upgrade.melonId
            };
        }

        this.saveGame();

        return { success: true, message: `${upgrade.name} 升级成功！`, upgrade, newLevel: level + 1 };
    }

    _getGlobalSaveKey() {
        return 'watermelonGame_global';
    }

    _getModeSaveKey(mode) {
        return 'watermelonGame_' + (mode || this.gameMode);
    }

    saveGlobalData() {
        const globalData = {
            unlockedModes: Array.from(this.unlockedModes),
            modeMaxDays: this.modeMaxDays || {},
            maxDayReached: this.maxDayReached || 1,
            totalPlayedDays: this.totalPlayedDays || 0,
            totalEarnedMoney: this.totalEarnedMoney || 0,
            globalEncountered: Array.from(this.globalEncountered || []),
            shareRewardClaimed: this.shareRewardClaimed || false
        };
        try {
            localStorage.setItem(this._getGlobalSaveKey(), JSON.stringify(globalData));
        } catch (e) {}
    }

    loadGlobalData() {
        const raw = localStorage.getItem(this._getGlobalSaveKey());
        if (raw) {
            try {
                const data = JSON.parse(raw);
                if (Array.isArray(data.unlockedModes)) {
                    this.unlockedModes = new Set(data.unlockedModes);
                } else {
                    this.unlockedModes = new Set(['classic']);
                }
                this.modeMaxDays = data.modeMaxDays || {};
                this.maxDayReached = data.maxDayReached || 1;
                this.totalPlayedDays = data.totalPlayedDays || 0;
                this.totalEarnedMoney = data.totalEarnedMoney || 0;
                if (Array.isArray(data.globalEncountered)) {
                    this.globalEncountered = new Set(data.globalEncountered);
                }
                this.shareRewardClaimed = data.shareRewardClaimed || false;
            } catch (e) {}
        } else {
            // 兼容旧存档：从 watermelonGame 迁移
            const oldSave = localStorage.getItem('watermelonGame');
            if (oldSave) {
                try {
                    const data = JSON.parse(oldSave);
                    if (Array.isArray(data.unlockedModes)) {
                        this.unlockedModes = new Set(data.unlockedModes);
                    } else {
                        this.unlockedModes = new Set(['classic']);
                    }
                    this.modeMaxDays = data.modeMaxDays || {};
                    this.maxDayReached = data.maxDayReached || 1;
                    this.totalPlayedDays = data.totalPlayedDays || 0;
                    this.totalEarnedMoney = data.totalEarnedMoney || 0;
                    if (Array.isArray(data.globalEncountered)) {
                        this.globalEncountered = new Set(data.globalEncountered);
                    }
                    this.shareRewardClaimed = data.shareRewardClaimed || false;
                    this.saveGlobalData();
                } catch (e) {}
            }
        }
    }

    // 剧情模式：从快照恢复当日状态并重试
    retryDay() {
        if (!this._storyDaySnapshot) return { success: false, message: '无可用快照' };
        const snap = this._storyDaySnapshot;
        this.money = snap.money;
        this.reputation = snap.reputation;
        this.inventory = { ...snap.inventory };
        this.gameOver = false;
        this.storyFailure = false;
        this.isBusinessOpen = false;
        this.currentCustomer = null;
        this.phase = 'idle';
        this.customersServed = 0;
        this.todayProfit = 0;
        this.todayRevenue = 0;
        this.todayTransactions = [];
        this.todaySatisfaction = 0;
        this.todayComplaints = 0;
        this.todayHonestCount = 0;
        this.todayCheatCount = 0;
        this.combo = 0;
        this.selectedMelonType = null;
        this.selectedMelonWeight = 0;
        this.playerPrice = 0;
        this.customerDemand = null;
        this.totalFinesToday = 0;
        this.wasFinedToday = false;
        this.chengguanEvent = null;
        this._dayCustomerQueue = this._generateDayQueue();
        this.saveGame();
        return { success: true, message: `重试第${this.day}天` };
    }

    saveGame() {
        const saveData = {
            money: this.money,
            day: this.day,
            magnet: this.magnet,
            reputation: this.reputation,
            inventory: this.inventory,
            upgrades: this.upgrades,
            gameMode: this.gameMode,
            endlessCustomerBonus: this.endlessCustomerBonus || 0,
            endlessChengguanBonus: this.endlessChengguanBonus || 0,
            noComplaintStreak: this.noComplaintStreak,
            questProgress: this.questProgress,
            completedQuests: Array.from(this.completedQuests),
            customerMemory: this.customerMemory || {},
            gameOver: this.gameOver,
            storyVictory: this.storyVictory,
            storyFailure: this.storyFailure,
            storyChapter: this.storyChapter,
            challengeVictory: this.challengeVictory
        };
        try {
            localStorage.setItem(this._getModeSaveKey(), JSON.stringify(saveData));
        } catch (e) {}
        // 全局数据单独保存
        this.saveGlobalData();
    }

    loadGame() {
        // 先加载全局数据
        this.loadGlobalData();
        // 再加载当前模式存档
        const saveData = localStorage.getItem(this._getModeSaveKey());
        if (saveData) {
            try {
                const data = JSON.parse(saveData);
                this.money = data.money ?? this.money;
                this.day = data.day ?? this.day;
                this.magnet = data.magnet ?? GAME_CONFIG.initialMagnet;
                this.reputation = data.reputation ?? this.reputation;
                this.inventory = data.inventory || this.inventory;
                this.upgrades = data.upgrades || this.upgrades;
                this.gameMode = data.gameMode || this.gameMode;
                this.endlessCustomerBonus = data.endlessCustomerBonus || 0;
                this.endlessChengguanBonus = data.endlessChengguanBonus || 0;
                this.noComplaintStreak = data.noComplaintStreak ?? this.noComplaintStreak;
                this.questProgress = data.questProgress || this.questProgress;
                if (Array.isArray(data.completedQuests)) {
                    this.completedQuests = new Set(data.completedQuests);
                }
                this.customerMemory = data.customerMemory || this.customerMemory || {};
                this.gameOver = data.gameOver || false;
                this.storyVictory = data.storyVictory || false;
                this.storyFailure = data.storyFailure || false;
                this.storyChapter = data.storyChapter || 'ch1';
                this.challengeVictory = data.challengeVictory || false;
                // 根据已到达天数重新校验解锁
                if (this.checkModeUnlocks()) {
                    this.saveGame();
                }
            } catch (e) {}
        }
    }

    loadModeSave(mode) {
        const key = this._getModeSaveKey(mode);
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch (e) { return null; }
    }

    hasModeSave(mode) {
        return !!localStorage.getItem(this._getModeSaveKey(mode));
    }

    clearModeSave(mode) {
        localStorage.removeItem(this._getModeSaveKey(mode));
    }

    resetGame() {
        this.money = GAME_CONFIG.initialMoney;
        this.day = GAME_CONFIG.initialDay;
        this.magnet = GAME_CONFIG.initialMagnet;
        this.reputation = GAME_CONFIG.initialReputation;
        this.customersServed = 0;
        this.isBusinessOpen = false;
        this.gameOver = false;
        this.isHuaqiangEvent = false;
        this.huaqiangDialogIndex = 0;
        this.phase = 'idle';
        this.currentCustomer = null;
        this.customerChoice = null;
        this.playerChoice = null;
        this.magnetActive = false;
        this.todayProfit = 0;
        this.todayRevenue = 0;
        this.currentWeight = 0;
        this.currentPrice = 0;
        this.selectedMelonType = null;
        this.selectedMelonWeight = 0;
        this.playerPrice = 0;
        this.customerDemand = null;
        this.todayTransactions = [];
        this.todaySatisfaction = 0;
        this.todayComplaints = 0;
        this.todayHonestCount = 0;
        this.todayCheatCount = 0;
        this.combo = 0;
        this.specialEvent = null;
        this.paused = false;
        this.gameMode = 'classic';
        this.upgrades = {
            magnetStock: 0,
            customerFlow: 0,
            reputationBoost: 0,
            earlyWarning: 0,
            connections: 0,
            quickPack: 0,
            officialLicense: 0,
            // 瓜种解锁升级项
            unlockQilin: 0,
            unlockTefeng: 0,
            unlock8424: 0,
            unlockSeedless: 0,
            shelfExpansion: 0
        };
        this.totalEarnedMoney = 0;
        this.noComplaintStreak = 0;
        this.questProgress = {};
        this.completedQuests = new Set();
        this.customerMemory = {};
        this.unlockedModes = new Set(['classic']);
        this.maxDayReached = 1;
        this.chengguanEvent = null;
        this.chengguanCaughtCount = 0;
        this.chengguanAvoidStreak = 0;
        this.totalFinesToday = 0;
        this.wasFinedToday = false;
        this._chengguanCooldownUntil = 0;
        this.generateWeather();
        this.initInventory();
        this.initQuestProgress();
        // 清除当前模式存档，保留全局解锁数据
        this.clearModeSave(this.gameMode);
    }

    getStatus() {
        return {
            money: this.money,
            day: this.day,
            magnet: this.magnet,
            reputation: this.reputation,
            inventory: this.inventory,
            isBusinessOpen: this.isBusinessOpen,
            customersServed: this.customersServed,
            maxCustomers: this.getMaxCustomersPerDay(),
            currentCustomer: this.currentCustomer,
            customerChoice: this.customerChoice,
            playerChoice: this.playerChoice,
            isHuaqiangEvent: this.isHuaqiangEvent,
            gameOver: this.gameOver,
            phase: this.phase,
            magnetActive: this.magnetActive,
            currentWeight: this.currentWeight,
            currentPrice: this.currentPrice,
            selectedMelonType: this.selectedMelonType,
            selectedMelonWeight: this.selectedMelonWeight,
            playerPrice: this.playerPrice,
            customerDemand: this.customerDemand,
            todayProfit: this.todayProfit,
            todayRevenue: this.todayRevenue,
            todaySatisfaction: this.todaySatisfaction,
            todayComplaints: this.todayComplaints,
            todayHonestCount: this.todayHonestCount,
            todayCheatCount: this.todayCheatCount,
            combo: this.combo,
            specialEvent: this.specialEvent,
            bargainDiscount: this.bargainDiscount,
            pendingDouble: this.pendingDouble,
            weather: this.weather,
            timePeriod: this.getCurrentTimePeriod(),
            reputationLevel: this.getReputationLevel(),
            upgrades: this.upgrades,
            chengguanEvent: this.chengguanEvent,
            chengguanCaughtCount: this.chengguanCaughtCount
        };
    }
}
