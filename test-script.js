// ============================================
// 华强瓜摊 - 测试脚本
// 使用方法：打开游戏后，按 F12 打开控制台，复制粘贴下面的代码并回车
// ============================================

(function() {
    console.log('%c🎮 华强瓜摊测试脚本已加载', 'color: #4CAF50; font-size: 16px; font-weight: bold;');

    const TestTools = {
        // 解锁所有模式
        unlockAllModes() {
            const saveKey = 'watermelonGame';
            let data = {};
            try {
                const saved = localStorage.getItem(saveKey);
                if (saved) data = JSON.parse(saved);
            } catch(e) {}
            data.unlockedModes = ['classic', 'story', 'challenge', 'endless'];
            localStorage.setItem(saveKey, JSON.stringify(data));
            console.log('%c✅ 所有模式已解锁', 'color: #4CAF50');
            this.reload();
        },

        // 重置经典模式并设置初始值
        resetClassic(day = 1, funds = 500, reputation = 80, magnets = 5) {
            const save = {
                day: day,
                funds: funds,
                reputation: reputation,
                magnets: magnets,
                unlockedMelons: ['local', 'qilin', 'heimeiren', '8424', 'seedless', 'texiaofeng'],
                inventory: { local: 10, qilin: 10, heimeiren: 10, '8424': 10, seedless: 10, texiaofeng: 10, unripe: 5 },
                completedDays: 0,
                totalRevenue: 0,
                totalProfit: 0,
                customerCount: 0,
                complaintCount: 0,
                lastDay: day - 1
            };
            localStorage.setItem('watermelonGame_classic', JSON.stringify(save));
            console.log('%c✅ 经典模式已重置', 'color: #4CAF50', save);
            this.reload();
        },

        // 重置剧情模式
        resetStory(chapter = 1, funds = 500, reputation = 80, magnets = 5) {
            const save = {
                currentChapter: chapter,
                chapterDay: 1,
                funds: funds,
                reputation: reputation,
                magnets: magnets,
                unlockedMelons: ['local', 'qilin', 'heimeiren', '8424', 'seedless', 'texiaofeng'],
                inventory: { local: 10, qilin: 10, heimeiren: 10, '8424': 10, seedless: 10, texiaofeng: 10, unripe: 5 },
                completedChapters: []
            };
            localStorage.setItem('watermelonGame_story', JSON.stringify(save));
            console.log('%c✅ 剧情模式已重置', 'color: #4CAF50', save);
            this.reload();
        },

        // 跳转到指定章节
        goToChapter(chapterNum) {
            this.resetStory(chapterNum, 500, 80, 5);
        },

        // 增加资金
        addFunds(amount = 1000) {
            const modes = ['classic', 'story', 'challenge', 'endless'];
            modes.forEach(mode => {
                const key = `watermelonGame_${mode}`;
                try {
                    const save = JSON.parse(localStorage.getItem(key) || '{}');
                    save.funds = (save.funds || 0) + amount;
                    localStorage.setItem(key, JSON.stringify(save));
                } catch(e) {}
            });
            console.log(`%c✅ 已为所有模式增加 ¥${amount}`, 'color: #4CAF50');
            this.reload();
        },

        // 增加声望
        addReputation(amount = 50) {
            const modes = ['classic', 'story', 'challenge', 'endless'];
            modes.forEach(mode => {
                const key = `watermelonGame_${mode}`;
                try {
                    const save = JSON.parse(localStorage.getItem(key) || '{}');
                    save.reputation = Math.min(100, (save.reputation || 0) + amount);
                    localStorage.setItem(key, JSON.stringify(save));
                } catch(e) {}
            });
            console.log(`%c✅ 已为所有模式增加 ${amount} 声望`, 'color: #4CAF50');
            this.reload();
        },

        // 清空所有存档
        clearAllSaves() {
            const keys = Object.keys(localStorage).filter(k => k.startsWith('watermelonGame'));
            keys.forEach(k => localStorage.removeItem(k));
            console.log('%c✅ 所有存档已清空', 'color: #f44336');
            this.reload();
        },

        // 刷新页面
        reload() {
            console.log('%c🔄 页面即将刷新...', 'color: #2196F3');
            setTimeout(() => location.reload(), 500);
        },

        // 显示帮助
        help() {
            console.log('%c📖 测试脚本使用说明', 'color: #FF9800; font-size: 14px; font-weight: bold;');
            console.log('  TestTools.unlockAllModes()   - 解锁所有游戏模式');
            console.log('  TestTools.resetClassic()     - 重置经典模式(默认第1天,500资金)');
            console.log('  TestTools.resetStory()       - 重置剧情模式(默认第1章,500资金)');
            console.log('  TestTools.goToChapter(3)     - 跳转到剧情模式第3章');
            console.log('  TestTools.addFunds(1000)     - 增加1000资金');
            console.log('  TestTools.addReputation(50)  - 增加50声望');
            console.log('  TestTools.clearAllSaves()    - 清空所有存档');
            console.log('  TestTools.help()             - 显示此帮助');
        }
    };

    window.TestTools = TestTools;
    TestTools.help();
})();
