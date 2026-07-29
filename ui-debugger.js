// ============================================
// 华强瓜摊 - 交互式UI调试工具
// 使用方法：F12控制台粘贴运行，然后直接拖拽UI元素调整位置
// ============================================

(function() {
    if (window.UIDebugger) {
        window.UIDebugger.toggle();
        return;
    }

    console.log('%c🎛️ UI调试工具已加载', 'color: #E91E63; font-size: 16px; font-weight: bold;');
    console.log('%c操作说明:', 'color: #E91E63');
    console.log('  1. 点击要调整的UI元素 - 显示蓝色边框');
    console.log('  2. 拖拽元素改变位置');
    console.log('  3. Shift+拖拽改变尺寸');
    console.log('  4. 选中后用方向键微调位置(1px)');
    console.log('  5. Shift+方向键微调位置(10px)');
    console.log('  6. Ctrl+C 复制当前元素的CSS');
    console.log('  7. 再次调用 UIDebugger.toggle() 关闭');

    const UIDebugger = {
        active: false,
        selectedEl: null,
        changes: {},  // 记录所有修改 {selector: {left, top, width, height, ...}}
        dragMode: null,  // 'move' or 'resize'
        dragStart: null,
        dragStartRect: null,
        overlay: null,
        infoPanel: null,

        toggle() {
            if (this.active) {
                this.deactivate();
            } else {
                this.activate();
            }
        },

        activate() {
            this.active = true;
            document.body.style.cursor = 'crosshair';

            // 创建信息面板
            this.infoPanel = document.createElement('div');
            this.infoPanel.id = 'ui-debug-panel';
            this.infoPanel.style.cssText = `
                position: fixed; top: 10px; right: 10px; z-index: 999999;
                background: rgba(20,20,30,0.95); color: #fff; padding: 12px 16px;
                border-radius: 8px; font-family: monospace; font-size: 12px;
                min-width: 280px; max-width: 360px; box-shadow: 0 8px 32px rgba(0,0,0,0.5);
                border: 1px solid rgba(255,255,255,0.2); line-height: 1.6;
            `;
            this.infoPanel.innerHTML = `
                <div style="color:#E91E63;font-weight:bold;margin-bottom:8px;">🎛️ UI调试工具 [已开启]</div>
                <div id="ui-debug-info" style="color:#aaa;">点击任意UI元素开始调整</div>
                <div id="ui-debug-changes" style="margin-top:8px;color:#4CAF50;max-height:300px;overflow-y:auto;"></div>
                <div style="margin-top:10px;border-top:1px solid rgba(255,255,255,0.15);padding-top:10px;">
                    <button id="ui-debug-copy" style="background:#4CAF50;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;margin-right:6px;">📋 复制CSS</button>
                    <button id="ui-debug-export" style="background:#2196F3;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;margin-right:6px;">💾 导出全部</button>
                    <button id="ui-debug-clear" style="background:#f44336;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;">🗑️ 清除</button>
                </div>
            `;
            document.body.appendChild(this.infoPanel);

            // 绑定事件
            this.onMouseOver = this.handleMouseOver.bind(this);
            this.onMouseOut = this.handleMouseOut.bind(this);
            this.onClick = this.handleClick.bind(this);
            this.onMouseDown = this.handleMouseDown.bind(this);
            this.onMouseMove = this.handleMouseMove.bind(this);
            this.onMouseUp = this.handleMouseUp.bind(this);
            this.onKeyDown = this.handleKeyDown.bind(this);

            document.addEventListener('mouseover', this.onMouseOver, true);
            document.addEventListener('mouseout', this.onMouseOut, true);
            document.addEventListener('click', this.onClick, true);
            document.addEventListener('mousedown', this.onMouseDown, true);
            document.addEventListener('mousemove', this.onMouseMove, true);
            document.addEventListener('mouseup', this.onMouseUp, true);
            document.addEventListener('keydown', this.onKeyDown, true);

            document.getElementById('ui-debug-copy').addEventListener('click', () => this.copyCSS());
            document.getElementById('ui-debug-export').addEventListener('click', () => this.exportAll());
            document.getElementById('ui-debug-clear').addEventListener('click', () => this.clearAll());

            console.log('%c✅ UI调试工具已激活', 'color: #4CAF50');
            console.log('点击UI元素开始调整，调整完成后点"导出全部"获取CSS');
        },

        deactivate() {
            this.active = false;
            document.body.style.cursor = '';
            if (this.selectedEl) {
                this.selectedEl.style.outline = '';
            }
            if (this.infoPanel) {
                this.infoPanel.remove();
                this.infoPanel = null;
            }
            document.removeEventListener('mouseover', this.onMouseOver, true);
            document.removeEventListener('mouseout', this.onMouseOut, true);
            document.removeEventListener('click', this.onClick, true);
            document.removeEventListener('mousedown', this.onMouseDown, true);
            document.removeEventListener('mousemove', this.onMouseMove, true);
            document.removeEventListener('mouseup', this.onMouseUp, true);
            document.removeEventListener('keydown', this.onKeyDown, true);
            console.log('%c✅ UI调试工具已关闭', 'color: #FF9800');
        },

        getSelector(el) {
            if (!el || el === document.body) return 'body';
            if (el.id) return '#' + el.id;
            let selector = el.tagName.toLowerCase();
            if (el.className && typeof el.className === 'string') {
                const classes = el.className.trim().split(/\s+/).slice(0, 2);
                selector += '.' + classes.join('.');
            }
            const parent = el.parentElement;
            if (parent) {
                const siblings = Array.from(parent.children).filter(c => c.tagName === el.tagName);
                if (siblings.length > 1) {
                    const index = siblings.indexOf(el) + 1;
                    selector += `:nth-of-type(${index})`;
                }
            }
            return selector;
        },

        handleMouseOver(e) {
            if (!this.active || e.target === this.infoPanel || this.infoPanel?.contains(e.target)) return;
            if (e.target !== this.selectedEl) {
                e.target.style.outline = '2px dashed rgba(255,193,7,0.6)';
                e.target.style.cursor = 'move';
            }
        },

        handleMouseOut(e) {
            if (!this.active) return;
            if (e.target !== this.selectedEl) {
                e.target.style.outline = '';
                e.target.style.cursor = '';
            }
        },

        handleClick(e) {
            if (!this.active) return;
            if (e.target === this.infoPanel || this.infoPanel?.contains(e.target)) return;
            e.preventDefault();
            e.stopPropagation();

            if (this.selectedEl) {
                this.selectedEl.style.outline = '';
            }
            this.selectedEl = e.target;
            this.selectedEl.style.outline = '3px solid #2196F3';
            this.updateInfo();
        },

        handleMouseDown(e) {
            if (!this.active || !this.selectedEl) return;
            if (e.target === this.infoPanel || this.infoPanel?.contains(e.target)) return;
            if (e.target !== this.selectedEl) return;

            e.preventDefault();
            this.dragMode = e.shiftKey ? 'resize' : 'move';
            this.dragStart = { x: e.clientX, y: e.clientY };
            this.dragStartRect = this.selectedEl.getBoundingClientRect();

            const computed = window.getComputedStyle(this.selectedEl);
            this.dragStartStyle = {
                left: computed.left,
                top: computed.top,
                width: computed.width,
                height: computed.height,
                position: computed.position
            };
        },

        handleMouseMove(e) {
            if (!this.active || !this.selectedEl || !this.dragMode) return;
            e.preventDefault();

            const dx = e.clientX - this.dragStart.x;
            const dy = e.clientY - this.dragStart.y;

            const el = this.selectedEl;
            const computed = window.getComputedStyle(el);

            // 确保是定位元素
            if (computed.position === 'static') {
                el.style.position = 'relative';
            }

            if (this.dragMode === 'move') {
                const newLeft = parseFloat(this.dragStartStyle.left) + dx;
                const newTop = parseFloat(this.dragStartStyle.top) + dy;
                el.style.left = newLeft + 'px';
                el.style.top = newTop + 'px';
            } else if (this.dragMode === 'resize') {
                const newWidth = parseFloat(this.dragStartStyle.width) + dx;
                const newHeight = parseFloat(this.dragStartStyle.height) + dy;
                el.style.width = Math.max(50, newWidth) + 'px';
                el.style.height = Math.max(30, newHeight) + 'px';
            }

            this.updateInfo();
        },

        handleMouseUp(e) {
            if (!this.active || !this.dragMode) return;
            this.dragMode = null;
            this.recordChange();
        },

        handleKeyDown(e) {
            if (!this.active || !this.selectedEl) return;
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            const el = this.selectedEl;
            const computed = window.getComputedStyle(el);
            if (computed.position === 'static') {
                el.style.position = 'relative';
            }

            const step = e.shiftKey ? 10 : 1;
            let moved = false;

            switch(e.key) {
                case 'ArrowLeft':  el.style.left = (parseFloat(computed.left) - step) + 'px'; moved = true; break;
                case 'ArrowRight': el.style.left = (parseFloat(computed.left) + step) + 'px'; moved = true; break;
                case 'ArrowUp':    el.style.top = (parseFloat(computed.top) - step) + 'px'; moved = true; break;
                case 'ArrowDown':  el.style.top = (parseFloat(computed.top) + step) + 'px'; moved = true; break;
                case 'Escape':
                    this.selectedEl.style.outline = '';
                    this.selectedEl = null;
                    this.updateInfo();
                    break;
                case 'c':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.copyCSS();
                    }
                    break;
            }

            if (moved) {
                e.preventDefault();
                this.updateInfo();
                this.recordChange();
            }
        },

        getCurrentStyle() {
            if (!this.selectedEl) return null;
            const computed = window.getComputedStyle(this.selectedEl);
            return {
                selector: this.getSelector(this.selectedEl),
                position: computed.position,
                left: computed.left,
                top: computed.top,
                right: computed.right,
                bottom: computed.bottom,
                width: computed.width,
                height: computed.height,
                zIndex: computed.zIndex,
                fontSize: computed.fontSize,
                margin: computed.margin,
                padding: computed.padding
            };
        },

        updateInfo() {
            const infoEl = document.getElementById('ui-debug-info');
            const changesEl = document.getElementById('ui-debug-changes');
            if (!infoEl) return;

            if (!this.selectedEl) {
                infoEl.textContent = '点击任意UI元素开始调整';
                return;
            }

            const s = this.getCurrentStyle();
            infoEl.innerHTML = `
                <div style="color:#2196F3;font-weight:bold;margin-bottom:4px;">选中: ${s.selector}</div>
                <div style="color:#aaa;">位置: left=${s.left}, top=${s.top}</div>
                <div style="color:#aaa;">尺寸: ${s.width} × ${s.height}</div>
                <div style="color:#aaa;">定位: ${s.position} | z-index: ${s.zIndex}</div>
                <div style="color:#888;font-size:11px;margin-top:4px;">拖拽=移动 | Shift+拖拽=缩放 | 方向键=微调</div>
            `;

            // 显示已记录的修改
            let changesHtml = '';
            Object.keys(this.changes).forEach(sel => {
                const c = this.changes[sel];
                changesHtml += `<div style="margin-top:4px;padding:4px 6px;background:rgba(76,175,80,0.15);border-radius:4px;">
                    <span style="color:#81C784;">${sel}</span><br>
                    <span style="color:#aaa;font-size:11px;">`;
                Object.keys(c).forEach(prop => {
                    changesHtml += `${prop}: ${c[prop]}; `;
                });
                changesHtml += `</span></div>`;
            });
            changesEl.innerHTML = changesHtml ? '<div style="color:#4CAF50;font-weight:bold;">已记录修改:</div>' + changesHtml : '';
        },

        recordChange() {
            if (!this.selectedEl) return;
            const sel = this.getSelector(this.selectedEl);
            const computed = window.getComputedStyle(this.selectedEl);

            this.changes[sel] = this.changes[sel] || {};
            const inline = this.selectedEl.style;

            if (inline.left) this.changes[sel].left = inline.left;
            if (inline.top) this.changes[sel].top = inline.top;
            if (inline.right) this.changes[sel].right = inline.right;
            if (inline.bottom) this.changes[sel].bottom = inline.bottom;
            if (inline.width) this.changes[sel].width = inline.width;
            if (inline.height) this.changes[sel].height = inline.height;
            if (inline.position) this.changes[sel].position = inline.position;
            if (inline.zIndex) this.changes[sel]['z-index'] = inline.zIndex;

            this.updateInfo();
        },

        copyCSS() {
            if (!this.selectedEl) {
                alert('请先选中一个元素');
                return;
            }
            const sel = this.getSelector(this.selectedEl);
            const changes = this.changes[sel] || {};
            let css = `${sel} {\n`;
            Object.keys(changes).forEach(prop => {
                css += `    ${prop}: ${changes[prop]};\n`;
            });
            css += `}`;

            navigator.clipboard.writeText(css).then(() => {
                console.log('%c📋 CSS已复制到剪贴板:', 'color: #4CAF50');
                console.log(css);
                alert('CSS已复制到剪贴板！\n\n' + css);
            });
        },

        exportAll() {
            if (Object.keys(this.changes).length === 0) {
                alert('没有修改记录');
                return;
            }

            let css = '/* UI调试工具导出的修改 */\n\n';
            Object.keys(this.changes).forEach(sel => {
                const c = this.changes[sel];
                css += `${sel} {\n`;
                Object.keys(c).forEach(prop => {
                    css += `    ${prop}: ${c[prop]};\n`;
                });
                css += `}\n\n`;
            });

            navigator.clipboard.writeText(css).then(() => {
                console.log('%c💾 全部CSS已导出到剪贴板:', 'color: #4CAF50');
                console.log(css);
                alert('全部CSS修改已复制到剪贴板！\n\n粘贴到控制台或发给我即可同步到文件。\n\n' + css);
            });
        },

        clearAll() {
            this.changes = {};
            if (this.selectedEl) {
                this.selectedEl.style.outline = '';
                this.selectedEl = null;
            }
            // 清除所有inline样式
            document.querySelectorAll('*[style]').forEach(el => {
                if (el === this.infoPanel || this.infoPanel?.contains(el)) return;
                if (el.style.outline) el.style.outline = '';
                if (el.style.position === 'relative' && !el.dataset.originalPosition) {
                    el.style.position = '';
                }
            });
            location.reload();
        }
    };

    window.UIDebugger = UIDebugger;
    UIDebugger.activate();
})();
