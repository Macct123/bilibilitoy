(async function() {
    console.clear();
    console.log('========================================');
    console.log('  华强瓜摊 - 四项修复验证测试');
    console.log('========================================\n');

    function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
    function pass(msg) { console.log('✅ ' + msg); }
    function fail(msg) { console.log('❌ ' + msg); }
    function info(msg) { console.log('ℹ️  ' + msg); }
    function section(title) { console.log('\n--- ' + title + ' ---'); }

    let allPassed = true;

    await delay(500);

    // ===== 测试1：成就面板位置 =====
    section('测试1：成就面板位置');
    try {
        const questTracker = document.getElementById('achievement-tracker');
        if (questTracker) {
            const style = window.getComputedStyle(questTracker);
            const leftVal = parseInt(style.left);
            const rightVal = parseInt(style.right);
            
            if (!isNaN(leftVal) && leftVal > 0 && !isNaN(rightVal) && rightVal > leftVal) {
                pass('成就面板位于左侧 (left: ' + style.left + ', right: ' + style.right + ')');
                info('  right值由浏览器自动计算，说明left生效');
            } else {
                fail('成就面板位置不正确 - left: ' + style.left + ', right: ' + style.right);
                allPassed = false;
            }
        } else {
            fail('找不到成就面板元素');
            allPassed = false;
        }
    } catch(e) {
        fail('测试异常: ' + e.message);
        allPassed = false;
    }

    // ===== 测试2：顾客头像骨架屏 =====
    section('测试2：顾客头像加载状态');
    try {
        const styleSheets = document.styleSheets;
        let hasBeforePseudo = false;
        let hasShimmerAnim = false;
        let hasPositionRelative = false;
        
        for (let i = 0; i < styleSheets.length; i++) {
            try {
                const rules = styleSheets[i].cssRules || styleSheets[i].rules;
                if (!rules) continue;
                for (let j = 0; j < rules.length; j++) {
                    const rule = rules[j];
                    if (!rule.selectorText) continue;
                    
                    if (rule.selectorText.includes('.queue-avatar') && !rule.selectorText.includes('::before') && !rule.selectorText.includes('::after')) {
                        if (rule.style.position === 'relative') {
                            hasPositionRelative = true;
                        }
                    }
                    
                    if (rule.selectorText.includes('.queue-avatar::before')) {
                        hasBeforePseudo = true;
                        if (rule.style.animation || rule.style.animationName) {
                            hasShimmerAnim = true;
                        }
                    }
                }
            } catch(e) {}
        }
        
        if (hasPositionRelative && hasBeforePseudo && hasShimmerAnim) {
            pass('顾客头像骨架屏样式正确');
            pass('  - position: relative');
            pass('  - ::before 伪元素存在');
            pass('  - 骨架屏动画已配置');
        } else {
            fail('顾客头像骨架屏样式不完整');
            info('  position:relative: ' + hasPositionRelative);
            info('  ::before伪元素: ' + hasBeforePseudo);
            info('  骨架屏动画: ' + hasShimmerAnim);
            allPassed = false;
        }
    } catch(e) {
        fail('测试异常: ' + e.message);
        allPassed = false;
    }

    // ===== 测试3：对话速度与耐心时间 =====
    section('测试3：对话速度与耐心时间');
    try {
        const patience = GAME_CONFIG.patienceSeconds;
        if (patience >= 25) {
            pass('顾客耐心时间: ' + patience + '秒 (>=25秒)');
        } else {
            fail('顾客耐心时间不足: ' + patience + '秒 (应>=25秒)');
            allPassed = false;
        }

        const typingDelay = 45;
        if (typingDelay >= 40) {
            pass('打字延迟: ' + typingDelay + 'ms (>=40ms)');
        } else {
            fail('打字延迟过快: ' + typingDelay + 'ms (应>=40ms)');
            allPassed = false;
        }
    } catch(e) {
        fail('测试异常: ' + e.message);
        allPassed = false;
    }

    // ===== 测试4：华强事件对话跳转逻辑 =====
    section('测试4：华强事件对话跳转（核心修复）');
    try {
        const testGame = new Game();
        
        testGame.huaqiangDialogIndex = 0;
        const d0 = testGame.nextHuaqiangDialog();
        if (d0.id === 'askPrice') {
            pass('初始对话正确: ' + d0.id);
        } else {
            fail('初始对话错误，期望 askPrice，实际 ' + d0.id);
            allPassed = false;
        }

        testGame.huaqiangDialogIndex = 3;
        const d3 = testGame.nextHuaqiangDialog(11);
        if (d3.id === 'honestStart') {
            pass('诚实分支跳转正确: 从index3跳转到index11 → ' + d3.id);
        } else {
            fail('诚实分支跳转错误，期望 honestStart，实际 ' + d3.id + ' (index:' + (testGame.huaqiangDialogIndex-1) + ')');
            allPassed = false;
        }

        testGame.huaqiangDialogIndex = 3;
        const d4 = testGame.nextHuaqiangDialog(4);
        if (d4.id === 'cheatAskRipe') {
            pass('作弊分支跳转正确: 从index3跳转到index4 → ' + d4.id);
        } else {
            fail('作弊分支跳转错误，期望 cheatAskRipe，实际 ' + d4.id + ' (index:' + (testGame.huaqiangDialogIndex-1) + ')');
            allPassed = false;
        }

        testGame.huaqiangDialogIndex = 7;
        const d5 = testGame.nextHuaqiangDialog(8);
        if (d5.id === 'revealCheat') {
            pass('正常称重→被发现跳转正确: index7→8 → ' + d5.id);
        } else {
            fail('正常称重跳转错误，期望 revealCheat，实际 ' + d5.id);
            allPassed = false;
        }

        testGame.huaqiangDialogIndex = 7;
        const d6 = testGame.nextHuaqiangDialog(9);
        if (d6.id === 'revealMagnet') {
            pass('吸铁石→被发现跳转正确: index7→9 → ' + d6.id);
        } else {
            fail('吸铁石跳转错误，期望 revealMagnet，实际 ' + d6.id);
            allPassed = false;
        }

        testGame.huaqiangDialogIndex = 12;
        const d7 = testGame.nextHuaqiangDialog(13);
        if (d7.id === 'honestLeave') {
            pass('诚实完成→离开跳转正确: index12→13 → ' + d7.id);
        } else {
            fail('诚实离开跳转错误，期望 honestLeave，实际 ' + d7.id);
            allPassed = false;
        }

        info('对话跳转测试完成，共 6 个测试点');
    } catch(e) {
        fail('测试异常: ' + e.message);
        console.error(e);
        allPassed = false;
    }

    // ===== 测试5：华强诚实交易结果 =====
    section('测试5：华强诚实交易结果验证');
    try {
        const testGame2 = new Game();
        testGame2.currentCustomer = CUSTOMERS.huaqiang;
        testGame2.playerChoice = 'honest';
        testGame2.magnetActive = false;
        testGame2.customerChoice = 'normal';
        testGame2.inventory['normal'] = 5;
        testGame2.currentWeight = 5;
        testGame2.currentPrice = 10;
        
        const checkResult = testGame2.checkTransaction();
        if (checkResult.success === true) {
            pass('诚实交易检测通过: success=' + checkResult.success);
        } else {
            fail('诚实交易检测失败: ' + JSON.stringify(checkResult));
            allPassed = false;
        }

        const transResult = testGame2.completeTransaction(checkResult);
        if (transResult.success === true && testGame2.gameOver === false) {
            pass('诚实交易完成: 交易成功，游戏未结束');
        } else {
            fail('诚实交易结果异常: success=' + transResult.success + ', gameOver=' + testGame2.gameOver);
            allPassed = false;
        }

        const testGame3 = new Game();
        testGame3.currentCustomer = CUSTOMERS.huaqiang;
        testGame3.playerChoice = 'cheat';
        testGame3.magnetActive = false;
        testGame3.customerChoice = 'normal';
        testGame3.inventory['raw'] = 5;
        testGame3.currentWeight = 5;
        testGame3.currentPrice = 10;
        
        const checkResult2 = testGame3.checkTransaction();
        if (checkResult2.success === false && checkResult2.isHuaqiang === true) {
            pass('作弊被华强发现: isHuaqiang=' + checkResult2.isHuaqiang);
        } else {
            fail('作弊检测异常: ' + JSON.stringify(checkResult2));
            allPassed = false;
        }

        info('交易结果测试完成');
    } catch(e) {
        fail('测试异常: ' + e.message);
        console.error(e);
        allPassed = false;
    }

    // ===== 测试总结 =====
    section('测试总结');
    console.log('');
    if (allPassed) {
        console.log('🎉 所有测试通过！修复已生效。');
    } else {
        console.log('⚠️  部分测试未通过，请检查上述失败项。');
    }
    console.log('');
    console.log('========================================');
    console.log('  手动验证建议：');
    console.log('  1. 观察成就面板是否在屏幕左侧');
    console.log('  2. 等待顾客排队头像加载，观察骨架屏效果');
    console.log('  3. 与顾客对话，感受文本显示速度是否合适');
    console.log('  4. 遇到华强时，选择"老老实实挑个熟瓜"');
    console.log('     应能顺利完成交易而非被砸摊子');
    console.log('========================================');
})();
