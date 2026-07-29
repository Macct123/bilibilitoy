// ============================================
// 华强瓜摊 - UI自动检测脚本
// 使用方法：打开游戏后，按 F12 打开控制台，复制粘贴下面的代码并回车
// 功能：自动检测UI重叠、元素显示异常、布局问题等
// ============================================

(function() {
    console.log('%c🔍 华强瓜摊UI自动检测启动', 'color: #9C27B0; font-size: 18px; font-weight: bold;');
    console.log('%c═══════════════════════════════', 'color: #9C27B0');

    const results = {
        passed: [],
        warnings: [],
        errors: [],
        info: []
    };

    function log(type, message, detail) {
        const colors = {
            pass: 'color: #4CAF50',
            warn: 'color: #FF9800',
            error: 'color: #f44336',
            info: 'color: #2196F3'
        };
        const icons = { pass: '✅', warn: '⚠️', error: '❌', info: 'ℹ️' };
        const key = type === 'pass' ? 'passed' : (type === 'warn' ? 'warnings' : (type === 'error' ? 'errors' : 'info'));
        results[key].push({ message, detail });
        console.log(`${icons[type]} %c${message}`, colors[type], detail || '');
    }

    function getRect(selector) {
        const el = document.querySelector(selector);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return {
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height,
            visible: el.offsetParent !== null && window.getComputedStyle(el).display !== 'none' && window.getComputedStyle(el).visibility !== 'hidden',
            opacity: parseFloat(window.getComputedStyle(el).opacity) || 0
        };
    }

    function checkOverlap(rect1, rect2, name1, name2) {
        if (!rect1 || !rect2 || !rect1.visible || !rect2.visible) return false;
        const overlap = !(rect1.right < rect2.left ||
                         rect1.left > rect2.right ||
                         rect1.bottom < rect2.top ||
                         rect1.top > rect2.bottom);
        if (overlap) {
            const overlapArea = Math.max(0, Math.min(rect1.right, rect2.right) - Math.max(rect1.left, rect2.left)) *
                               Math.max(0, Math.min(rect1.bottom, rect2.bottom) - Math.max(rect1.top, rect2.top));
            const area1 = rect1.width * rect1.height;
            const area2 = rect2.width * rect2.height;
            const minArea = Math.min(area1, area2);
            const overlapPercent = (overlapArea / minArea * 100).toFixed(1);
            return { overlap: true, overlapPercent, overlapArea };
        }
        return { overlap: false };
    }

    function runAllTests() {
        console.log('\n%c📊 开始检测...', 'color: #9C27B0; font-size: 14px; font-weight: bold;');

        // ===== 1. 检测关键元素是否存在 =====
        console.log('\n%c--- 1. 关键元素存在性检测 ---', 'color: #673AB7; font-weight: bold;');

        const elements = [
            { selector: '#game-container', name: '游戏容器' },
            { selector: '#game-wrapper', name: '游戏包装器', hiddenNormal: true },
            { selector: '#top-bar', name: '顶部状态栏' },
            { selector: '#game-scene', name: '游戏场景' },
            { selector: '.stall-zone', name: '摊位区域' },
            { selector: '.scale-area', name: '秤区域' },
            { selector: '#scale-screen', name: '秤屏幕' },
            { selector: '#scale-plate', name: '秤盘' },
            { selector: '.operation-zone', name: '底部操作区' },
            { selector: '.action-section', name: '按钮区域' },
            { selector: '.shelves-section', name: '瓜架区域' },
            { selector: '.dialogue-section', name: '对话区域' },
            { selector: '#bottom-bar', name: '底部栏' },
            { selector: '.day-badge', name: '天数徽章' },
            { selector: '.achievement-tracker', name: '成就追踪面板' },
            { selector: '#customer-stage', name: '顾客区域' },
            { selector: '#order-display', name: '订单显示' },
            { selector: '#pricing-modal', name: '报价弹窗', hiddenNormal: true },
            { selector: '#melon-slots', name: '瓜位网格' }
        ];

        elements.forEach(item => {
            const el = document.querySelector(item.selector);
            if (el) {
                const style = window.getComputedStyle(el);
                const visible = el.offsetParent !== null && style.display !== 'none' && style.visibility !== 'hidden';
                if (visible) {
                    const rect = el.getBoundingClientRect();
                    log('pass', `${item.name} 正常显示`, `尺寸: ${rect.width.toFixed(0)}x${rect.height.toFixed(0)}px`);
                } else {
                    if (item.hiddenNormal) {
                        log('info', `${item.name} 当前隐藏（正常）`, `display: ${style.display}`);
                    } else {
                        log('warn', `${item.name} 存在但不可见`, `display: ${style.display}, visibility: ${style.visibility}`);
                    }
                }
            } else {
                log('error', `${item.name} 不存在`, `选择器: ${item.selector}`);
            }
        });

        // ===== 2. 检测UI重叠 =====
        console.log('\n%c--- 2. UI重叠检测 ---', 'color: #673AB7; font-weight: bold;');

        const mainPanels = [
            { selector: '.stall-zone', name: '摊位区域' },
            { selector: '#customer-stage', name: '顾客区域' },
            { selector: '.achievement-tracker', name: '成就追踪面板' },
            { selector: '.challenge-goal-panel', name: '挑战目标面板' },
            { selector: '.shelves-section', name: '瓜架区域' },
            { selector: '.day-badge', name: '天数徽章' },
            { selector: '.customer-progress-badge', name: '顾客进度徽章' }
        ];

        for (let i = 0; i < mainPanels.length; i++) {
            for (let j = i + 1; j < mainPanels.length; j++) {
                const rect1 = getRect(mainPanels[i].selector);
                const rect2 = getRect(mainPanels[j].selector);
                const result = checkOverlap(rect1, rect2, mainPanels[i].name, mainPanels[j].name);
                if (result.overlap) {
                    if (result.overlapPercent > 50) {
                        log('error', `${mainPanels[i].name} 与 ${mainPanels[j].name} 严重重叠`, `重叠率: ${result.overlapPercent}%`);
                    } else {
                        log('warn', `${mainPanels[i].name} 与 ${mainPanels[j].name} 轻微重叠`, `重叠率: ${result.overlapPercent}%`);
                    }
                }
            }
        }

        // ===== 3. 检测秤区域 =====
        console.log('\n%c--- 3. 秤区域检测 ---', 'color: #673AB7; font-weight: bold;');

        const scaleArea = getRect('.scale-area');
        const scaleScreen = getRect('#scale-screen');
        const scalePlate = getRect('#scale-plate');

        if (scaleArea) {
            if (scaleArea.height < 100) {
                log('error', '秤区域高度不足', `高度: ${scaleArea.height.toFixed(0)}px (正常应>150px)`);
            } else {
                log('pass', '秤区域高度正常', `${scaleArea.height.toFixed(0)}px`);
            }
        }

        if (scaleScreen && scalePlate) {
            const screenOverlap = checkOverlap(scaleScreen, scalePlate, '秤屏幕', '秤盘');
            if (screenOverlap.overlap && screenOverlap.overlapPercent > 30) {
                log('error', '秤屏幕挡住了秤盘', `重叠率: ${screenOverlap.overlapPercent}%`);
            } else {
                log('pass', '秤屏幕与秤盘布局正常', screenOverlap.overlap ? `轻微重叠: ${screenOverlap.overlapPercent}%` : '无重叠');
            }
        }

        // ===== 4. 检测按钮区域 =====
        console.log('\n%c--- 4. 按钮区域检测 ---', 'color: #673AB7; font-weight: bold;');

        const buttons = [
            { selector: '#start-btn', name: '开始营业按钮' },
            { selector: '#honest-btn', name: '老实给瓜按钮' },
            { selector: '#magnet-btn', name: '吸铁石按钮' }
        ];

        buttons.forEach(btn => {
            const el = document.querySelector(btn.selector);
            if (el) {
                const rect = el.getBoundingClientRect();
                const style = window.getComputedStyle(el);
                const isDisabled = el.disabled;
                if (rect.height < 20 || rect.width < 50) {
                    log('warn', `${btn.name} 尺寸过小`, `${rect.width.toFixed(0)}x${rect.height.toFixed(0)}px`);
                } else {
                    log('pass', `${btn.name} 尺寸正常`, `${rect.width.toFixed(0)}x${rect.height.toFixed(0)}px ${isDisabled ? '(已禁用)' : ''}`);
                }
            }
        });

        // ===== 5. 检测文字可读性 =====
        console.log('\n%c--- 5. 文字可读性检测 ---', 'color: #673AB7; font-weight: bold;');

        const textElements = [
            { selector: '.scale-weight', name: '秤重量文字', minSize: 20 },
            { selector: '.scale-price', name: '秤价格文字', minSize: 14 },
            { selector: '#day-counter', name: '天数文字', minSize: 14 },
            { selector: '.customer-name', name: '顾客名字', minSize: 14 },
            { selector: '.dialogue-text', name: '对话文字', minSize: 14 },
            { selector: '.quest-title', name: '任务标题', minSize: 12 }
        ];

        textElements.forEach(item => {
            const el = document.querySelector(item.selector);
            if (el) {
                const style = window.getComputedStyle(el);
                const fontSize = parseFloat(style.fontSize);
                if (fontSize < item.minSize) {
                    log('warn', `${item.name} 字体偏小`, `${fontSize.toFixed(0)}px (建议>=${item.minSize}px)`);
                } else {
                    log('pass', `${item.name} 字体大小正常`, `${fontSize.toFixed(0)}px`);
                }
            }
        });

        // ===== 6. 检测视口适配 =====
        console.log('\n%c--- 6. 视口适配检测 ---', 'color: #673AB7; font-weight: bold;');

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        log('info', '当前视口尺寸', `${vw}x${vh}px`);

        const gameContainer = getRect('#game-container');
        if (gameContainer) {
            const scaleX = vw / gameContainer.width;
            const scaleY = vh / gameContainer.height;
            const scale = Math.min(scaleX, scaleY);
            log('info', '游戏缩放比例', `scale: ${scale.toFixed(3)} (基准1280x720)`);

            if (scale < 0.5) {
                log('warn', '缩放比例过小，可能导致文字看不清', `scale: ${scale.toFixed(3)}`);
            }
        }

        // ===== 7. 检测图片加载 =====
        console.log('\n%c--- 7. 图片加载检测 ---', 'color: #673AB7; font-weight: bold;');

        const images = document.querySelectorAll('img');
        let loadedCount = 0;
        let errorCount = 0;
        let errorImages = [];
        images.forEach((img, idx) => {
            if (img.complete) {
                if (img.naturalWidth > 0) {
                    loadedCount++;
                } else {
                    errorCount++;
                    errorImages.push(img.src || `img[${idx}]`);
                }
            } else {
                errorImages.push(img.src || `img[${idx}] (未完成加载)`);
            }
        });
        log('info', '图片加载状态', `总计: ${images.length}, 已加载: ${loadedCount}, 失败: ${errorCount}`);
        if (errorCount > 0) {
            log('warn', `有 ${errorCount} 张图片加载失败`, errorImages.join(', '));
        }

        // ===== 8. 检测z-index层级 =====
        console.log('\n%c--- 8. 重要元素z-index检测 ---', 'color: #673AB7; font-weight: bold;');

        const zIndexElements = [
            { selector: '#top-bar', name: '顶部栏' },
            { selector: '.achievement-tracker', name: '任务面板' },
            { selector: '.stall-zone', name: '摊位区' },
            { selector: '.scale-screen', name: '秤屏幕' },
            { selector: '.operation-zone', name: '操作区' },
            { selector: '.shelves-section', name: '瓜架区域' },
            { selector: '.day-badge', name: '天数徽章' }
        ];

        zIndexElements.forEach(item => {
            const el = document.querySelector(item.selector);
            if (el) {
                const zIndex = window.getComputedStyle(el).zIndex;
                log('info', `${item.name} z-index`, zIndex);
            }
        });

        // ===== 汇总报告 =====
        console.log('\n%c═══════════════════════════════', 'color: #9C27B0');
        console.log('%c📋 检测报告汇总', 'color: #9C27B0; font-size: 16px; font-weight: bold;');
        console.log(`  ✅ 通过: ${results.passed.length} 项`);
        console.log(`  ⚠️ 警告: ${results.warnings.length} 项`);
        console.log(`  ❌ 错误: ${results.errors.length} 项`);
        console.log(`  ℹ️ 信息: ${results.info.length} 项`);

        if (results.errors.length > 0) {
            console.log('\n%c❌ 发现的错误:', 'color: #f44336; font-weight: bold;');
            results.errors.forEach((e, i) => console.log(`  ${i + 1}. ${e.message} - ${e.detail}`));
        }

        if (results.warnings.length > 0) {
            console.log('\n%c⚠️ 需要注意的警告:', 'color: #FF9800; font-weight: bold;');
            results.warnings.forEach((w, i) => console.log(`  ${i + 1}. ${w.message} - ${w.detail}`));
        }

        console.log('\n%c💡 提示: 输入 UITester.run() 可重新检测', 'color: #607D8B');

        return results;
    }

    const UITester = {
        run: runAllTests,
        results: results,

        // 只检测重叠
        checkOverlap() {
            console.log('%c🔍 仅检测UI重叠...', 'color: #673AB7; font-weight: bold;');
            // 简化版重叠检测
            const panels = document.querySelectorAll('.melon-shelves-toggle, .pricing-panel-toggle, .achievement-tracker, .challenge-goal-panel, .stall-zone');
            let overlapCount = 0;
            panels.forEach((p1, i) => {
                panels.forEach((p2, j) => {
                    if (j <= i) return;
                    const r1 = p1.getBoundingClientRect();
                    const r2 = p2.getBoundingClientRect();
                    const overlap = !(r1.right < r2.left || r1.left > r2.right || r1.bottom < r2.top || r1.top > r2.bottom);
                    if (overlap) {
                        overlapCount++;
                        console.log(`%c⚠️ ${p1.className || p1.id} 与 ${p2.className || p2.id} 重叠`, 'color: #FF9800');
                    }
                });
            });
            console.log(`%c共检测到 ${overlapCount} 处重叠`, overlapCount > 0 ? 'color: #f44336' : 'color: #4CAF50');
        },

        // 打印元素位置
        inspect(selector) {
            const el = document.querySelector(selector);
            if (!el) {
                console.log(`%c❌ 找不到元素: ${selector}`, 'color: #f44336');
                return;
            }
            const rect = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            console.log(`%c📐 ${selector}`, 'color: #2196F3; font-weight: bold;');
            console.log(`  位置: left=${rect.left.toFixed(1)}, top=${rect.top.toFixed(1)}, right=${rect.right.toFixed(1)}, bottom=${rect.bottom.toFixed(1)}`);
            console.log(`  尺寸: width=${rect.width.toFixed(1)}, height=${rect.height.toFixed(1)}`);
            console.log(`  显示: display=${style.display}, visibility=${style.visibility}, opacity=${style.opacity}`);
            console.log(`  定位: position=${style.position}, z-index=${style.zIndex}`);
            return { rect, style };
        }
    };

    window.UITester = UITester;

    // 自动运行一次
    setTimeout(runAllTests, 500);
})();
