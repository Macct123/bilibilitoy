# 🍉 郝哥瓜摊 - 模拟经营小游戏

一款基于 HTML5 / JavaScript 的西瓜摊经营模拟游戏，支持 B 站 TOY 平台发布作品。

> 买瓜、卖瓜、小心生瓜蛋子会被强哥劈摊哦！

---

## ✨ 游戏特色

- 🎮 **四种游戏模式**：剧情模式 / 经典模式 / 挑战模式 / 无尽模式
- 🎭 **38 位梗顾客**：鬼畜全明星阵容，每位都有专属对话与性格
- 🏆 **成就墙置物架**：三层奖杯陈列，三星完成度系统
- 📖 **顾客图鉴**：收集解锁所有梗顾客详情
- ⛈️ **天气 & 城管事件**：雨天、城管突袭、各种随机事件
- 📱 **全平台适配**：电脑 / 手机 / 平板均可横屏游玩
- 🌧️ **动态天气系统**：雨、雾、热浪、雷阵雨等多种天气效果

---

## 🚀 快速开始

```bash
# 直接打开
用浏览器打开 index.html 即可游玩

# 或启动本地服务器（推荐，避免跨域资源加载问题）
# Python 3
python -m http.server 8080
# 然后访问 http://localhost:8080
```

> 推荐使用 Chrome / Edge / Firefox 等现代浏览器，建议横屏游玩。

---

## 🛠️ 技术栈

- 纯前端实现，无需构建工具
- **HTML5** - 页面结构
- **CSS3** - 动画、响应式布局
- **Vanilla JavaScript (原生 JS)** - 游戏逻辑与 UI 交互
- **SVG** - 图标与装饰图形
- **LocalStorage** - 存档持久化

---

## 📁 项目结构

```
bilibilitoy/
├── index.html          # 游戏主页面
├── style.css         # 所有样式与动画
├── data.js           # 顾客数据、成就、配置
├── game.js           # 游戏核心逻辑（经营、事件循环、顾客池
├── ui.js             # UI 渲染与交互
├── audio.js          # 音频系统
└── images/
    ├── customers/       # 梗顾客立绘 & 头像
    ├── regular_customers/  # 普通顾客
    └── chengguan/       # 城管立绘
```

---

## 🎯 玩法简介

| 模式 | 说明 |
|------|------|
| 📖 **剧情模式** | 跟随强哥传说，解锁专属章节剧情 |
| 🍈 **经典模式** | 稳扎稳打，体验买瓜卖瓜乐趣 |
| ⭐ **挑战模式** | 5 日极限经营，双重目标限时挑战 |
| ♾️ **无尽模式** | 看你能把瓜摊开多少天 |

---

## ⚠️ 免责声明

本项目为 **粉丝二创** 与 **技术演示** 性质，仅供娱乐与交流学习使用。

- 游戏中出现的所有梗角色、台词、形象及相关素材，均来源于网络公开的影视片段与二创文化，**不代表任何真实人物或品牌**，请勿对号入座。
- 游戏内数值与经营逻辑纯属虚构，不构成任何现实投资或经营建议。
- 如您认为本作品有任何侵犯您合法权益的内容，请及时通过作者主页联系作者处理。

---

## 📄 开源协议

本项目基于 **MIT License** 开源。

```
MIT License

Copyright (c) 2025 Macct

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 👥 制作人员

| 分工 | 成员 |
|------|------|
| 开发 | @Macct |
| 设计 | @im1ssu |
| 美术 | @Macct |
| 程序 | @Macct、@Kimi、@DeepSeek |
| 测试 | @Macct、@im1ssu、@地胍、@LG、@良猫、@易沽濁酒夢京華、@Ray阳仔 |

作者 B 站主页：[Macct](https://space.bilibili.com/3546381606193499)

---

<p align="center">
  🍉 Have fun selling melons! 🍉
</p>
