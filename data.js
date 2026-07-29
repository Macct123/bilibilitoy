// 华强瓜摊 - 数据与资源配置（v200 全面重构）
// 美术风格：电视剧《征服》华强买瓜片段人物原型，AI 重绘为极度写实电视剧风格
// 全局禁止 emoji，所有图标均使用 SVG

const IMAGE_ENDPOINT = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image';
// 主要梗角色使用本地生成的真实图片（images/customers/），其余角色继续用API
const makeImage = (prompt, size = 'portrait_4_3') => `${IMAGE_ENDPOINT}?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;

function pickOne(arr) {
    return Array.isArray(arr) && arr.length ? arr[Math.floor(Math.random() * arr.length)] : arr;
}

// 种子伪随机数生成器（mulberry32算法，0-1之间）
function mulberry32(seed) {
    let t = seed >>> 0;
    return function() {
        t += 0x6D2B79F5;
        let r = t;
        r = Math.imul(r ^ r >>> 15, r | 1);
        r ^= r + Math.imul(r ^ r >>> 7, r | 61);
        return ((r ^ r >>> 14) >>> 0) / 4294967296;
    };
}

function pickSome(arr, count) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
}

// ===== 场景背景图 =====
const SCENE_MAIN_BG = makeImage(
    'Premium mobile game background, bustling Chinese summer town market street in 1990s, wooden watermelon stall with red and white striped canvas awning in foreground, piles of fresh green watermelons on wooden counter, hanging red lanterns, cobblestone ground, traditional grey brick houses, warm golden afternoon sunlight, soft blue sky with white clouds, background vendors and shoppers silhouettes, Cooking Fever art style, rich saturated colors, detailed polished cartoon illustration, depth of field, high quality game art, no text no watermark',
    'landscape_16_9'
);

const SCENE_BG_SUNNY = makeImage(
    'Premium mobile game background, bustling Chinese summer town market street in 1990s, wooden watermelon stall with red and white striped canvas awning in foreground, piles of fresh green watermelons, bright sunny day with clear blue sky, strong warm golden sunlight, sharp shadows, vibrant saturated colors, cheerful atmosphere, Cooking Fever art style, detailed polished cartoon illustration, depth of field, high quality game art, no text no watermark',
    'landscape_16_9'
);

const SCENE_BG_CLOUDY = makeImage(
    'Premium mobile game background, Chinese 1990s summer town market street, wooden watermelon stall with red and white striped awning, piles of fresh green watermelons, soft cloudy day with fluffy white and grey clouds, diffused daylight, calm muted colors, gentle atmosphere, Cooking Fever art style, detailed polished cartoon illustration, depth of field, high quality game art, no text no watermark',
    'landscape_16_9'
);

const SCENE_BG_RAINY = makeImage(
    'Premium mobile game background, Chinese 1990s summer town market street during rain, wooden watermelon stall with red and white striped awning, wet cobblestone ground with puddles, fresh green watermelons glistening, grey stormy sky, rain pouring down, cool blue-grey tones, moody atmosphere, Cooking Fever art style, detailed polished cartoon illustration, depth of field, high quality game art, no text no watermark',
    'landscape_16_9'
);

const SCENE_BG_FOGGY = makeImage(
    'Premium mobile game background, Chinese 1990s summer town market street early morning fog, wooden watermelon stall with red and white striped awning, piles of fresh green watermelons, thick white mist and haze, low visibility, soft grey-white palette, mysterious calm mood, Cooking Fever art style, detailed polished cartoon illustration, depth of field, high quality game art, no text no watermark',
    'landscape_16_9'
);

const SCENE_BG_SUNSET = makeImage(
    'Premium mobile game background, Chinese 1990s summer town market street at golden hour sunset, wooden watermelon stall with red and white striped awning, piles of fresh green watermelons, orange pink and purple sky, long warm shadows, nostalgic golden orange lighting, rich warm colors, Cooking Fever art style, detailed polished cartoon illustration, depth of field, high quality game art, no text no watermark',
    'landscape_16_9'
);

// ===== 游戏模式配置 =====
const GAME_MODES = {
    classic: {
        name: '经典模式',
        description: '稳扎稳打，体验传统买瓜卖瓜',
        longDescription: '经典模式是标准经营玩法：每天有明确的盈利、服务、声望目标，可自由升级摊位、推进任务，华强与城管按正常概率出现。达成每日目标可获得奖励，适合熟悉系统并解锁挑战模式。',
        initialMoney: 80,
        initialReputation: 35,
        initialDay: 1,
        maxCustomersPerDay: 7,
        dailyGoalEnabled: true,
        timeLimit: 0,
        weatherEnabled: true,
        chengguanEnabled: true,
        huaqiangEnabled: true,
        questTreeEnabled: true,
        endless: false,
        difficulty: 'normal',
        unlockRequirement: null,
        // 经典模式专属：到达第 3 天解锁挑战模式
        unlocks: {
            challenge: { type: 'modeDay', mode: 'classic', value: 3 }
        }
    },
    story: {
        name: '剧情模式',
        description: '跟随华强传说，章节目标推进剧情',
        longDescription: '剧情模式以章节推进：共12个章节，没有每日目标，取而代之的是每章独特剧情事件与章节目标；第3章华强初现，第6章城管查摊，第9章华强再临，第12章终极挑战。每章失败即游戏结束，层层递进体验完整的瓜摊老板成长史。',
        initialMoney: 100,
        initialReputation: 40,
        initialDay: 1,
        maxCustomersPerDay: 6,
        dailyGoalEnabled: false,
        timeLimit: 0,
        weatherEnabled: true,
        chengguanEnabled: true,
        huaqiangEnabled: true,
        questTreeEnabled: true,
        endless: false,
        difficulty: 'normal',
        unlockRequirement: null,
        storyMode: true,
        chapters: [
            {
                id: 'ch1', name: '初来乍到', day: 1, focus: '学会经营', event: null,
                intro: '第一次出摊？没关系，跟着指引一步步学会买瓜卖瓜的基本操作。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 3, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 15, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '清晨的菜市场还带着露水味，你推着崭新的瓜摊车，第一次站到了这条老街的拐角。' },
                    { speaker: '摊主', text: '（擦了擦手）今日开张，不求大赚，先把口碑立起来。' },
                    { speaker: '旁白', text: '别紧张，跟着提示一步步来，很快就能上手。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '太阳落山，你数了数今天的收入，虽然不多，但每一笔都踏实。' },
                    { speaker: '摊主', text: '第一天还算顺利，基本流程算是摸熟了。' },
                    { speaker: '旁白', text: '街坊们开始记住这个新来的瓜摊老板，第一章「初来乍到」顺利完成。' }
                ]
            },
            {
                id: 'ch2', name: '老街规矩', day: 2, focus: '初露锋芒', event: null,
                intro: '第二天出摊，街坊邻里都在看着。多卖几个瓜，把生意做起来。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 5, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 25, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '第二天，天气不错。你比昨天早半小时就支起了摊子。' },
                    { speaker: '摊主', text: '昨天认识的几位街坊说今天还来，得准备好瓜。' },
                    { speaker: '旁白', text: '街角卖菜的王婶朝你点了点头，算是打了招呼。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '今天的生意比昨天好不少，瓜卖出去大半。' },
                    { speaker: '摊主', text: '照这个势头，用不了多久就能回本了。' },
                    { speaker: '旁白', text: '第二章「老街规矩」结束，你开始在这条街上有了一席之地。' }
                ]
            },
            {
                id: 'ch3', name: '风云突变', day: 3, focus: '华强初现', event: 'huaqiang',
                intro: '刘华强听说这条街新开了瓜摊，今天专程过来「捧场」。招待好顾客，稳稳把这一章完成。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 4, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 25, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '一连两天，你的瓜摊小有起色。可今天一早，市场里就流传着一句话：强哥要过来「看看」。' },
                    { speaker: '摊主', text: '刘华强？那条街上没人敢惹的主儿……今天可得打起十二分精神。' },
                    { speaker: '旁白', text: '远处的黑色身影越来越近，墨镜反光里藏着审视的目光。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '华强没有找茬，收起钱转身离去，围观的街坊们暗暗松了口气。' },
                    { speaker: '摊主', text: '这一关算是过了，但这名字，以后怕是绕不开了。' },
                    { speaker: '旁白', text: '第三章「风云突变」结束，你的名声在这条街上又稳了一分。' }
                ]
            },
            {
                id: 'ch4', name: '远近闻名', day: 4, focus: '生意红火', event: null,
                intro: '华强来过之后，你的瓜摊名气大增。今天顾客格外多，考验你的节奏把控。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 6, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 40, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '「连强哥都夸的瓜摊」——这话一上午就传遍了半条街。' },
                    { speaker: '摊主', text: '今天人比前几天加起来还多，得加快速度了。' },
                    { speaker: '旁白', text: '队伍排到了隔壁修鞋的门口，老周笑着说你抢了他的风水宝地。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '你忙得满头大汗，但心里美滋滋的——瓜卖得快，钱也赚得多。' },
                    { speaker: '摊主', text: '名气这东西，还真是双刃剑。累归累，值了。' },
                    { speaker: '旁白', text: '第四章「远近闻名」落幕，你的瓜摊成了这条街的新地标。' }
                ]
            },
            {
                id: 'ch5', name: '暗流涌动', day: 5, focus: '生瓜诱惑', event: 'magnet',
                intro: '最近生瓜蛋子进货价极低，有人劝你掺着卖。但被发现的后果……你自己掂量。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 5, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 35, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '批发商偷偷塞给你一筐生瓜蛋子，价钱低得离谱。' },
                    { speaker: '摊主', text: '（盯着那筐瓜）这要是混着卖，利润能翻一倍……但万一被发现呢？' },
                    { speaker: '旁白', text: '你想起上次有人卖生瓜被顾客泼了一脸西瓜汁的事，心里打了个寒颤。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '不管你怎么选，今天的生意结束了。钱重要，还是良心重要，只有你自己知道。' },
                    { speaker: '摊主', text: '做生意，心里那杆秤，得端平。' },
                    { speaker: '旁白', text: '第五章「暗流涌动」结束，你对自己的底线有了更清楚的认识。' }
                ]
            },
            {
                id: 'ch6', name: '风波再起', day: 6, focus: '城管查摊', event: 'chengguan',
                intro: '最近城管巡逻频繁，今天尤其要注意别被抓到把柄。存货可以少卖，保住利润就算成功。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 5, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 30, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '这几天市场上风声紧，隔壁摊的老王昨天刚被收了秤。' },
                    { speaker: '摊主', text: '城管专挑小动作多的下手，今天宁可少赚，也不能被抓。' },
                    { speaker: '旁白', text: '你收起吸铁石，把摊位整理得干干净净，迎接今天的顾客。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '城管的车最终没有停在你的摊前，你靠规矩经营熬过了这场风波。' },
                    { speaker: '摊主', text: '做生意，长久靠的还是本分。' },
                    { speaker: '旁白', text: '第六章「风波再起」落幕，街坊们更愿意信你这个实诚老板了。' }
                ]
            },
            {
                id: 'ch7', name: '雨季来临', day: 7, focus: '雨天经营', event: 'rain',
                intro: '下雨天顾客少，但能来的都是真心想买的。稳住心态，雨天也能有好收成。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 4, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 25, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '一大早，雨点就噼里啪啦打在瓜棚上。街上行人稀稀拉拉。' },
                    { speaker: '摊主', text: '雨天生意淡，但瓜不耐放，能卖一个是一个。' },
                    { speaker: '旁白', text: '你撑起大伞，把瓜摊往屋檐下挪了挪，静候顾客上门。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '雨停的时候，你卖出去的瓜比预想的还多几个。' },
                    { speaker: '摊主', text: '下雨天还来买瓜的，都是真爱粉啊。' },
                    { speaker: '旁白', text: '第七章「雨季来临」结束，你学会了在逆境中做生意。' }
                ]
            },
            {
                id: 'ch8', name: '竞争对手', day: 8, focus: '价格战', event: 'competition',
                intro: '街对面新开了一家瓜摊，价格比你低。是跟着降价还是保质量？这是个问题。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 5, unit: '人' },
                    { id: 'reputation', name: '声望保持', target: 50, unit: '点' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '街对面突然支起了另一个瓜摊，老板扯着嗓子喊「八毛一斤」。' },
                    { speaker: '摊主', text: '这价格，连成本都不够吧？肯定有鬼。' },
                    { speaker: '旁白', text: '几个老顾客犹豫了一下，还是朝你这边走来——他们认的是你这张脸。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '一天下来，虽然少了些散客，但老主顾一个没走。' },
                    { speaker: '摊主', text: '打价格战没意思，靠质量才能长久。' },
                    { speaker: '旁白', text: '第八章「竞争对手」结束，你用品质守住了自己的阵地。' }
                ]
            },
            {
                id: 'ch9', name: '华强再临', day: 9, focus: '华强回访', event: 'huaqiang2',
                intro: '刘华强又回来了，这次他带了两个兄弟。别紧张，正常发挥就好。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 5, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 45, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '一辆黑色轿车停在街口，华强从副驾驶下来，身后跟着两个人高马大的兄弟。' },
                    { speaker: '摊主', text: '（咽了口唾沫）又来了……这次是几个意思？' },
                    { speaker: '旁白', text: '华强大摇大摆走到你摊前，墨镜后的眼睛看不出情绪。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '华强买了个最大的麒麟瓜，扔下钱就走，扔下一句：「下次还来。」' },
                    { speaker: '摊主', text: '（松了口气）这算是……认可我了？' },
                    { speaker: '旁白', text: '第九章「华强再临」结束，你和华强之间的关系似乎有了微妙的变化。' }
                ]
            },
            {
                id: 'ch10', name: '老街一哥', day: 10, focus: '声望之战', event: 'reputation',
                intro: '是时候证明自己不是黑心摊主了。今日需同时达成资金与声望目标，否则难以在这条街立足。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 6, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 60, unit: '¥' }
                ],
                requires: { reputation: 65, money: 250 },
                introDialog: [
                    { speaker: '旁白', text: '第十天，市场里的目光都聚焦在你的瓜摊上。有人等着看笑话，也有人盼着你能立住。' },
                    { speaker: '摊主', text: '今天不只要赚钱，还要让整条街知道，我卖的是良心瓜。' },
                    { speaker: '旁白', text: '这是最后一章，成败在此一举。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '夕阳西下，你的瓜摊前排起了长队，曾经质疑你的人也纷纷竖起大拇指。' },
                    { speaker: '摊主', text: '这条路，我终于走出名堂了。' },
                    { speaker: '旁白', text: '第十章「老街一哥」完成，你用实力和口碑征服了整个市场。' }
                ]
            },
            {
                id: 'ch11', name: '新的开始', day: 12, focus: '扩大经营', event: null,
                intro: '生意越来越红火，你打算再进点新品种。先把今天的生意做好，明天去批发市场看看。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 7, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 80, unit: '¥' }
                ],
                introDialog: [
                    { speaker: '旁白', text: '第十二天，你盘了盘账——资金已经远超预期。' },
                    { speaker: '摊主', text: '光靠这几种瓜不够卖了，得找点新品种。' },
                    { speaker: '旁白', text: '隔壁修鞋的老周递来根烟：「小伙子，干得不错。」' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '收摊的时候，你在笔记本上写下了明天要去的批发市场地址。' },
                    { speaker: '摊主', text: '这只是开始，以后的路还长着呢。' },
                    { speaker: '旁白', text: '第十一章「新的开始」结束，你的瓜摊生意进入了新的阶段。' }
                ]
            },
            {
                id: 'ch12', name: '最终考验', day: 15, focus: '终极挑战', event: 'final',
                intro: '第十五天，华强、城管、老顾客、新面孔都来了。这是对你经营能力的最终考验。',
                goals: [
                    { id: 'serve', name: '招待顾客', target: 8, unit: '人' },
                    { id: 'profit', name: '今日盈利', target: 100, unit: '¥' }
                ],
                requires: { reputation: 75, money: 500 },
                introDialog: [
                    { speaker: '旁白', text: '第十五天，一个普通的夏日，但这条街似乎比往常热闹得多。' },
                    { speaker: '摊主', text: '（深吸一口气）来吧，让你们看看什么叫真正的瓜摊老板。' },
                    { speaker: '旁白', text: '从清晨到黄昏，顾客来了一波又一波。你从容应对，游刃有余。' }
                ],
                outroDialog: [
                    { speaker: '旁白', text: '夜幕降临，你数着今天的收入，脸上露出了欣慰的笑容。' },
                    { speaker: '摊主', text: '从第一天的手忙脚乱，到现在的从容不迫……我做到了。' },
                    { speaker: '旁白', text: '第十二章「最终考验」完成！你已经成为这条街上名副其实的「瓜王」。故事还在继续，但属于你的传奇，才刚刚开始。' }
                ]
            }
        ],
        // 剧情模式专属：到达第 3 天（完成第 3 章）解锁无尽模式
        unlocks: {
            endless: { type: 'modeDay', mode: 'story', value: 3 }
        }
    },
    challenge: {
        name: '挑战模式',
        description: '5天极限挑战，限时硬指标，失败即重来',
        longDescription: '挑战模式共5关，每天5分钟限时经营，必须同时达成资金与声望双硬指标才能进入下一天。顾客更多、容错更低，任何一天不达标即挑战失败。通关全部5天即为终极挑战成功！',
        initialMoney: 80,
        initialReputation: 40,
        initialDay: 1,
        maxCustomersPerDay: 12,
        dailyGoalEnabled: true,
        timeLimit: 300,
        weatherEnabled: true,
        chengguanEnabled: true,
        huaqiangEnabled: true,
        questTreeEnabled: false,
        endless: false,
        difficulty: 'hard',
        challengeMode: true,
        unlockRequirement: { type: 'modeDay', mode: 'classic', value: 3 },
        introTitle: '挑战模式 · 极限5日挑战',
        introRules: [
            '每天5分钟限时经营，时间到自动收摊',
            '每天需同时达成「资金」与「声望」双目标',
            '任何一天未达标，挑战直接失败',
            '顾客更多节奏更快，考验你的经营速度',
            '通关全部5天即为挑战成功！'
        ],
        challengeGoals: [
                { day: 1, targetMoney: 220, targetReputation: 55, theme: '初试牛刀', desc: '第一天热热身，熟悉快节奏' },
                { day: 2, targetMoney: 320, targetReputation: 60, theme: '渐入佳境', desc: '客流增多，开始考验速度与质量' },
                { day: 3, targetMoney: 450, targetReputation: 65, theme: '华强来访', desc: '华强可能出现，小心应对' },
                { day: 4, targetMoney: 620, targetReputation: 70, theme: '城管巡查', desc: '城管频繁，注意合规经营' },
                { day: 5, targetMoney: 850, targetReputation: 75, theme: '终极考验', desc: '最后一天，全力冲刺！' }
            ]
    },
    endless: {
        name: '无尽模式',
        description: '没有收摊，客流与巡查压力逐日增强',
        longDescription: '无尽模式没有结算弹窗，每天顾客走满后自动进入下一天。天数越高，顾客越多、城管越频繁、价格越敏感，挑战你能撑多少天。',
        introTitle: '无尽模式 · 永不停歇的瓜摊',
        introRules: [
            '每天自动进入下一天，没有收摊和结算',
            '初始资金250元，所有瓜种和瓜架自动解锁',
            '难度逐日递增：顾客更多、城管更频繁、价格更敏感',
            '华强可能随机出现，失败可按当天重来',
            '资金耗尽或声望归零即为终结',
            '追求最高天数，冲击瓜摊传奇！'
        ],
        initialMoney: 250,
        initialReputation: 50,
        initialDay: 1,
        maxCustomersPerDay: 10,
        dailyGoalEnabled: false,
        timeLimit: 0,
        weatherEnabled: true,
        chengguanEnabled: true,
        huaqiangEnabled: true,
        questTreeEnabled: true,
        endless: true,
        difficulty: 'hard',
        // 无尽模式需要先在剧情模式撑到第 3 天才能解锁
        unlockRequirement: { type: 'modeDay', mode: 'story', value: 3 },
        scaling: {
            customerFlowIncreasePerDay: 0.5,
            chengguanChanceIncreasePerDay: 0.012,
            priceSensitivityIncreasePerDay: 0.015
        }
    }
};

// ===== 主菜单每日贴士 =====
const DAILY_TIPS = [
    '雨天顾客耐心下降，记得快点称瓜；晴天适合尝试卖贵一点的麒麟瓜。',
    '吸铁石能使重量+30%且价格+15%，但遇到眼光毒辣的顾客或城管时会被发现。升级「吸铁石渠道」可增加每日补充数量。',
    '声望越高，顾客越容易接受高价；作弊被抓会大幅降低声望。',
    '不同顾客偏好不同瓜种，留意他们的选择可以更快成交。',
    '连续成功交易会积累连击，带来额外收益加成。',
    '城管喜欢在雨天或你作弊频繁时出现，升级「眼线」可以提前预警。',
    '剧情模式中会解锁华强专属对话，尽量贴合原剧选项。',
    '收摊时会结算当日收益，合理进货才能撑过更多天数。',
    '挑战模式有时间限制，优先完成目标而不是追求单笔利润。',
    '无尽模式下没有终点，看看你能坚持多少天不被华强或城管终结。'
];

// ===== 西瓜品种 =====
const WATERMELONS = {
    normal: {
        id: 'normal',
        name: '本地西瓜',
        cost: 5,
        pricePerJin: 1.8,
        ripeness: 100,
        description: '最常见的红瓤瓜，甜脆多汁',
        color: '#43A047',
        stripeColor: 'rgba(0,40,0,0.45)',
        unlocked: true,
        unlockCost: 0,
        slotIndex: 0
    },
    qilin: {
        id: 'qilin',
        name: '麒麟瓜',
        cost: 8,
        pricePerJin: 2.5,
        ripeness: 90,
        description: '皮薄肉厚，甜度很高',
        color: '#66BB6A',
        stripeColor: 'rgba(20,60,20,0.35)',
        unlocked: false,
        unlockCost: 120,
        unlockDay: 2,
        slotIndex: 2
    },
    black: {
        id: 'black',
        name: '黑美人',
        cost: 5,
        pricePerJin: 1.9,
        ripeness: 80,
        description: '墨绿外皮，口感细腻',
        color: '#3E2723',
        stripeColor: 'rgba(0,0,0,0.5)',
        unlocked: true,
        unlockCost: 0,
        slotIndex: 1
    },
    '8424': {
        id: '8424',
        name: '8424 西瓜',
        cost: 10,
        pricePerJin: 3.0,
        ripeness: 95,
        description: '精品瓜种，又甜又沙',
        color: '#2E7D32',
        stripeColor: 'rgba(0,50,0,0.5)',
        unlocked: false,
        unlockCost: 280,
        unlockDay: 5,
        slotIndex: 4
    },
    seedless: {
        id: 'seedless',
        name: '无子西瓜',
        cost: 9,
        pricePerJin: 3.2,
        ripeness: 85,
        description: '吃着省事，适合小孩',
        color: '#388E3C',
        stripeColor: 'rgba(20,60,20,0.28)',
        unlocked: false,
        unlockCost: 380,
        unlockDay: 7,
        slotIndex: 5
    },
    tefeng: {
        id: 'tefeng',
        name: '特小凤',
        cost: 7,
        pricePerJin: 2.3,
        ripeness: 82,
        description: '黄瓤小西瓜，特色品种',
        color: '#F9A825',
        stripeColor: 'rgba(120,80,0,0.35)',
        unlocked: false,
        unlockCost: 180,
        unlockDay: 3,
        slotIndex: 3
    },
    raw: {
        id: 'raw',
        name: '生瓜蛋子',
        cost: 2,
        pricePerJin: 0,
        ripeness: 30,
        description: '没熟透的瓜，成本低但容易露馅',
        color: '#AED581',
        stripeColor: 'rgba(80,100,40,0.25)',
        unlocked: true,
        unlockCost: 0,
        slotIndex: 6
    }
};

// ===== 顾客系统：基于《征服》华强买瓜片段人物 =====
const CUSTOMERS = {
    huaqiang: {
        id: 'huaqiang',
        name: '刘华强',
        title: '熟人',
        imageUrl: 'images/customers/hq.jpg',
        avatarUrl: 'images/customers/hq_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #263238 0%, #424242 50%, #616161 100%)',
        svgAvatar: 'huaqiang',
        description: '黑皮衣、墨镜，往摊前一杵，整条街都静了',
        memeSource: '电视剧《征服》',
        memeExplain: '出自2003年电视剧《征服》第9集，孙红雷饰演的黑帮老大刘华强买瓜时发现商贩缺斤少两，问出经典台词"这瓜保熟吗？"后持刀捅伤商贩。该片段在B站鬼畜区被广泛二次创作，"这瓜保熟吗""我问你这瓜保熟吗"成为网络经典名梗。',
        suspicion: 1.0,
        mustFindCheat: true,
        difficulty: 'boss',
        mood: 'suspicious',
        priceSensitivity: 0.95
    },

    // 片尾三人组：黑背心小弟
    sidekickBlack: {
        id: 'sidekickBlack',
        name: '黑子',
        title: '跟班',
        imageUrl: 'images/regular_customers/sidekickBlack.jpg',
        avatarUrl: 'images/regular_customers/sidekickBlack_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #263238 0%, #37474F 50%, #546E7A 100%)',
        svgAvatar: 'tough',
        description: '华强身后穿黑背心的兄弟，眼神不善',
        suspicion: 0.55,
        difficulty: 'medium',
        mood: 'tough',
        priceSensitivity: 0.60,
        preferredTypes: ['normal', 'black', 'qilin'],
        dialogs: {
            greet: [
                '老板，给强哥挑个像样的瓜，别拿生瓜蛋子糊弄事儿。',
                '哎，卖瓜的，强哥要个瓜，挑熟点儿的，听见没有？',
                '过来，给强哥称一个，麻利儿的。'
            ],
            choose: [
                '来个本地西瓜，要熟透的。',
                '挑个黑美人，别拿皮厚的糊弄。',
                '称个麒麟瓜，甜一点的。'
            ],
            confirm: ['就这个，称吧。', '快点儿，强哥还等着呢。', '别墨迹了，称完走人。'],
            foundRaw: [
                '拿生瓜卖我们？这生意还想不想干了？',
                '糊弄谁呢？这瓜一切开芯儿都是白的！',
                '生瓜蛋子也敢拿出来，你胆子不小啊。'
            ],
            foundMagnet: [
                '这秤底下垫了什么？别想蒙我。',
                '称怎么不对劲？你是不是动了手脚？',
                '这秤有问题吧，想糊弄我们？'
            ],
            satisfied: ['还行，算你识相。', '瓜不错，下次还找你。', '这还差不多。'],
            leave: ['走了。', '回见。', '撤了。']
        }
    },

    // 片尾三人组：壮汉跟班
    sidekickStrong: {
        id: 'sidekickStrong',
        name: '大壮',
        title: '跟班',
        imageUrl: 'images/regular_customers/sidekickStrong.jpg',
        avatarUrl: 'images/regular_customers/sidekickStrong_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #3E2723 0%, #5D4037 50%, #795548 100%)',
        svgAvatar: 'strong',
        description: '块头大、话少，往旁边一站就吓人',
        suspicion: 0.45,
        difficulty: 'medium',
        mood: 'serious',
        priceSensitivity: 0.55,
        preferredTypes: ['normal', 'black', 'qilin'],
        dialogs: {
            greet: [
                '老板，来个瓜，要甜的，别拿次的。',
                '称一个瓜，挑熟点儿的。',
                '老板，买个瓜，快点儿。'
            ],
            choose: [
                '来个本地西瓜。',
                '挑个黑美人。',
                '称个麒麟瓜。'
            ],
            confirm: ['就这个，称吧。', '称。', '快点儿。'],
            foundRaw: [
                '你敢糊弄我？这瓜是生的！',
                '这瓜不熟，退钱！',
                '拿生瓜打发我？你是不想干了？'
            ],
            foundMagnet: [
                '这秤有问题，重新称。',
                '称不对，你动了手脚吧？',
                '你秤底下有东西，当我看不见？'
            ],
            satisfied: ['嗯，甜。', '还可以。', '不错。'],
            leave: ['走了。', '嗯。', '走了。']
        }
    },

    // 片尾三人组：年轻小弟
    sidekickYoung: {
        id: 'sidekickYoung',
        name: '小涛',
        title: '跟班',
        imageUrl: 'images/regular_customers/sidekickYoung.jpg',
        avatarUrl: 'images/regular_customers/sidekickYoung_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #1A237E 0%, #283593 50%, #3949AB 100%)',
        svgAvatar: 'young',
        description: '华强旁边年轻气盛的小弟，看热闹不嫌事大',
        suspicion: 0.4,
        difficulty: 'medium',
        mood: 'confident',
        priceSensitivity: 0.62,
        preferredTypes: ['8424', 'qilin', 'seedless'],
        dialogs: {
            greet: [
                '老板，我也来一个，你可别坑我啊。',
                '给我也挑一个瓜，要熟的啊。',
                '老板，称个瓜，别拿次的给我。'
            ],
            choose: [
                '给我拿个 8424 西瓜。',
                '称个麒麟瓜。',
                '要个无子西瓜。'
            ],
            confirm: [
                '挑个熟的，生了我可不要。',
                '给我挑好点儿的啊。',
                '就这个吧，称称。'
            ],
            foundRaw: [
                '这瓜没熟吧？你这生意还怎么做？',
                '老板你逗我呢？这瓜是生的！',
                '生瓜也拿出来卖？太不讲究了吧。'
            ],
            foundMagnet: [
                '称怎么跳了一下？有问题吧？',
                '这称数不对啊，你是不是压秤了？',
                '称有问题，别想蒙我。'
            ],
            satisfied: [
                '可以，真甜。',
                '瓜还行，老板会做生意。',
                '不错，下次还买。'
            ],
            leave: ['走了。', '回见啊老板。', '走了。']
        }
    },

    // 过程中的路人：骑车路人
    cyclist: {
        id: 'cyclist',
        name: '小李',
        title: '路人',
        imageUrl: 'images/regular_customers/cyclist.jpg',
        avatarUrl: 'images/regular_customers/cyclist_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #1565C0 0%, #1976D2 50%, #42A5F5 100%)',
        svgAvatar: 'cyclist',
        description: '骑车路过，停下来想买块瓜解暑',
        suspicion: 0.15,
        difficulty: 'easy',
        mood: 'curious',
        priceSensitivity: 0.40,
        preferredTypes: ['normal', '8424', 'seedless'],
        dialogs: {
            greet: [
                '老板，这天儿太热了，给我挑个瓜解解渴。',
                '大热天的，来个瓜凉快凉快。',
                '老板，这瓜甜不甜？给我挑一个。'
            ],
            choose: [
                '给我来个本地西瓜。',
                '称个 8424 西瓜。',
                '要个无子西瓜。'
            ],
            confirm: [
                '就这个吧，称一下多重。',
                '看着不错，称一个。',
                '行，就它了。'
            ],
            foundRaw: [
                '这瓜吃着怎么没味儿？你是不是给我拿错了？',
                '咦，这瓜不怎么甜啊，没熟吧？',
                '老板，这瓜不太对劲啊。'
            ],
            foundMagnet: [
                '怎么感觉比家里称的重？',
                '这重量是不是多了点？',
                '称是不是偏了？'
            ],
            satisfied: [
                '凉快！老板会挑瓜。',
                '真甜，舒服！',
                '好吃，下次还买。'
            ],
            leave: ['谢了老板。', '走了啊。', '回见。']
        }
    },

    // 过程中的路人：背手老头
    oldSpectator: {
        id: 'oldSpectator',
        name: '张大爷',
        title: '老街坊',
        imageUrl: 'images/regular_customers/oldSpectator.jpg',
        avatarUrl: 'images/regular_customers/oldSpectator_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #455A64 0%, #607D8B 50%, #78909C 100%)',
        svgAvatar: 'old',
        description: '背着手看热闹的老街坊，顺便买个瓜',
        suspicion: 0.2,
        difficulty: 'easy',
        mood: 'friendly',
        priceSensitivity: 0.35,
        preferredTypes: ['normal', 'qilin', 'black'],
        dialogs: {
            greet: [
                '小老板，今天瓜看着挺新鲜啊，给我挑一个。',
                '这瓜堆得挺满，给我来一个尝尝。',
                '老板，给我挑个甜一点儿的。'
            ],
            choose: [
                '来个本地西瓜。',
                '称个麒麟瓜。',
                '挑个黑美人。'
            ],
            confirm: [
                '就这个，帮我称一下。',
                '看着还行，称吧。',
                '老板眼光不错，就它了。'
            ],
            foundRaw: [
                '哎哟，这瓜怎么这么生？你给我换一个！',
                '不行不行，这瓜没熟，重新挑！',
                '你这瓜挑得不行啊，太生了。'
            ],
            foundMagnet: [
                '你这秤是不是不太对？我再看看。',
                '这称数怎么跟我想的不一样？',
                '小伙子，秤要准啊。'
            ],
            satisfied: [
                '甜！下次还来你这儿买。',
                '好吃，老板会做生意。',
                '不错不错，再来一个。'
            ],
            leave: ['走了啊，回见。', '慢慢卖啊。', '回见。']
        }
    },

    // 过程中的路人：买菜大妈
    auntie: {
        id: 'auntie',
        name: '赵秀兰',
        title: '买菜大妈',
        imageUrl: 'images/regular_customers/auntie.jpg',
        avatarUrl: 'images/regular_customers/auntie_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #C2185B 0%, #D81B60 50%, #EC407A 100%)',
        svgAvatar: 'auntie',
        description: '买菜多年的大妈，眼睛尖、嘴也厉害',
        suspicion: 0.7,
        difficulty: 'hard',
        mood: 'sharp',
        priceSensitivity: 0.75,
        dialogs: {
            greet: [
                '老板，你这瓜新鲜吗？可别拿隔夜的糊弄我。',
                '给我挑个好瓜，别拿次的，我眼睛尖着呢。',
                '你这瓜怎么卖的？给我称一个，要熟的。'
            ],
            choose: [
                '称个 8424 西瓜，我要看切开的。',
                '来个特小凤。',
                '挑个麒麟瓜。'
            ],
            confirm: [
                '帮我挑个好点儿的，我要切开看熟不熟。',
                '挑个熟的，生了我可不付钱。',
                '我要看切开的，别蒙我。'
            ],
            foundRaw: [
                '我就知道！这瓜芯还是白的，这也敢拿出来卖？',
                '好啊你，拿生瓜骗我？给我退！',
                '这瓜根本没熟，你还好意思卖？'
            ],
            foundMagnet: [
                '等等，你这秤读数怎么跳了一下？有问题！',
                '这秤不对！你是不是压了东西？',
                '想少我秤？没门儿！'
            ],
            satisfied: [
                '嗯，这次还像样。',
                '瓜可以，下次还来。',
                '还行，老板实诚。'
            ],
            leave: ['走了。', '回去了。', '走了啊。']
        }
    },

    // 过程中的路人：水果摊同行
    peerVendor: {
        id: 'peerVendor',
        name: '胖哥',
        title: '同行',
        imageUrl: 'images/regular_customers/peerVendor.jpg',
        avatarUrl: 'images/regular_customers/peerVendor_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #2E7D32 0%, #43A047 50%, #66BB6A 100%)',
        svgAvatar: 'vendor',
        description: '隔壁水果摊的胖哥，过来串个门儿',
        suspicion: 0.5,
        difficulty: 'medium',
        mood: 'friendly',
        priceSensitivity: 0.50,
        preferredTypes: ['normal', 'qilin', '8424'],
        dialogs: {
            greet: [
                '老弟，生意怎么样？给我挑一个尝尝。',
                '来，给我挑个瓜，我尝尝你家货。',
                '老板，给我称一个，我看看品质怎么样。'
            ],
            choose: [
                '来个本地西瓜。',
                '称个麒麟瓜。',
                '挑个 8424 西瓜。'
            ],
            confirm: [
                '挑个熟点儿的，我自己也会看。',
                '给我挑个好的，别坏了自己名声。',
                '就这个吧，我看看成色。'
            ],
            foundRaw: [
                '行啊你，拿生瓜糊弄同行是吧？',
                '这瓜不行啊，你进货的时候没挑？',
                '同行面前还卖生瓜，不合适吧？'
            ],
            foundMagnet: [
                '你这秤...啧啧，我不多说。',
                '老弟，秤要准，咱们都是做生意的。',
                '这秤，你自己心里清楚。'
            ],
            satisfied: [
                '嗯，瓜不错，哪儿进的货？',
                '甜，品质可以。',
                '行，这瓜配得上这价。'
            ],
            leave: ['走了，改天聊。', '回摊儿了。', '走了，有空串门。']
        }
    },

    // 鸡汤来咯：炊事员（演员陆二喜，《激战江南》穿山甲）
    cook: {
        id: 'cook',
        name: '老冯',
        title: '炊事员',
        imageUrl: 'images/customers/cook.jpg',
        avatarUrl: 'images/customers/cook_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #FFF8E1 0%, #FFE082 50%, #FFCA28 100%)',
        svgAvatar: 'old',
        description: '代号穿山甲的双料特工，笑呵呵端来鸡汤，谁知道汤里放了什么',
        memeSource: 'B站鬼畜·炊事员特务',
        memeExplain: '出自B站2021年爆火鬼畜视频，一个伪装成炊事员打入我军内部的特务，代号"穿山甲"，自认为没被识破身份，最后喝下自己做的毒鸡汤，自爆身份后倒地而亡。"穿山甲到底说了什么"成为B站横跨2021年的经典名梗，相关鬼畜视频播放量过千万。',
        suspicion: 0.5,
        difficulty: 'medium',
        mood: 'cheerful',
        priceSensitivity: 0.55,
        preferredTypes: ['normal', 'qilin', 'black'],
        dialogs: {
            greet: [
                '鸡汤来咯！啊不是，西瓜来咯！老板给我挑一个。',
                '哈哈哈，老板，你这瓜摊不错嘛，给我来一个。',
                '嘿嘿，挑个瓜，要甜的，可不能糊弄我。'
            ],
            choose: [
                '来个本地西瓜，熟透的那种。',
                '称个麒麟瓜吧。',
                '挑个黑美人。'
            ],
            confirm: [
                '这喝瓜多是一件美事啊！',
                '挑好了？我可是很挑的。',
                '行，就这个，称吧。'
            ],
            foundRaw: [
                '这瓜要是生的，那我可不客气了。',
                '你敢拿生瓜对付我？你知不知道我是谁？',
                '生瓜？你这摊儿是不是不想开了？'
            ],
            foundMagnet: [
                '你这秤，不对劲吧？',
                '称怎么看着不对啊？',
                '我眼睛尖着呢，别想蒙我。'
            ],
            satisfied: [
                '甜！这瓜跟我熬的汤一样讲究。',
                '不错，老板实诚。',
                '好瓜，下次带兄弟来。'
            ],
            leave: ['走了，喝汤去。', '回见啊。', '嘿嘿，走了。']
        }
    },

    // 成吉思鸡创始人：印度街头厨神
    genghisChicken: {
        id: 'genghisChicken',
        name: '拉姆',
        title: '成吉思鸡创始人',
        imageUrl: 'images/customers/lamu.jpg',
        avatarUrl: 'images/customers/lamu_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #E65100 0%, #FF8F00 50%, #FFB300 100%)',
        svgAvatar: 'vendor',
        description: '取食仅充腹中需，莫使珍馐委沟渠。印度街头做鸡高手',
        memeSource: '印度街头美食·成吉思鸡',
        memeExplain: '印度德里街头小吃Changezi Chicken，由一位名叫穆罕默德·法兹里的摔跤手创立，他因崇拜成吉思汗给自己取外号"成吉思摔跤手"，并自创香料焖鸡。印度博主烹饪视频被搬运到B站后，搭配译制腔配音和肌肉摊主形象爆火，"取食仅充腹中需，莫使珍馐委沟渠"等台词成为名梗。',
        suspicion: 0.25,
        difficulty: 'easy',
        mood: 'cheerful',
        priceSensitivity: 0.35,
        preferredTypes: ['normal', '8424', 'seedless'],
        dialogs: {
            greet: [
                '取食仅充腹中需——老板，给我挑个好瓜。',
                '莫使珍馐委沟渠，给我来一个甜的瓜。',
                '老板你好！给我挑一个最好的瓜，拜托了。'
            ],
            choose: [
                '来个最大的本地西瓜，谢谢！',
                '我要8424西瓜，朋友推荐过的。',
                '无子西瓜，方便好吃！'
            ],
            confirm: [
                '就这个，称一下多少钱。',
                '很好，这就是我想要的。',
                '称吧称吧。'
            ],
            foundRaw: [
                '这瓜太生了朋友，不行！',
                '朋友你这瓜不新鲜，我是做吃的，我懂。',
                '生瓜不能卖，这样不对。'
            ],
            foundMagnet: [
                '等等，称不对，我是诚实的生意人。',
                '这个重量……好像不太对。',
                '称有问题，重新来。'
            ],
            satisfied: [
                '好瓜！这瓜真甜，跟好食材一样讲究。',
                '好吃好吃，老板手艺不错。',
                '老板你真是个实诚人。'
            ],
            leave: ['谢谢老板！下次见。', '走了，拜拜。', '走了，回头再来。']
        }
    },

    // 杰哥
    jiege: {
        id: 'jiege',
        name: '杰哥',
        title: '大哥',
        imageUrl: 'images/customers/jiege.jpg',
        avatarUrl: 'images/customers/jiege_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #1B5E20 0%, #388E3C 50%, #66BB6A 100%)',
        svgAvatar: 'tough',
        description: '戴黑框眼镜的光头大哥，嘴上说着"让我看看"',
        memeSource: '台湾教育片《如果早知道男生也会被性侵》',
        memeExplain: '出自2013年中国台湾教育事务主管部门制作的性别平等倡导片，片中"杰哥"的台词"让我看看""杰哥不要啦"因场面过于真实、题材前卫，被网友搬运到B站后迅速走红鬼畜区，"让我康康"成为网络流行语。',
        suspicion: 0.6,
        difficulty: 'medium',
        mood: 'confident',
        priceSensitivity: 0.55,
        preferredTypes: ['qilin', '8424', 'normal'],
        dialogs: {
            greet: [
                '老板，听说你瓜不错，让我看看。',
                '哎哟，这瓜看着挺大嘛，让我看看。',
                '老板，过来，让我看看你有什么好瓜。'
            ],
            choose: [
                '来个麒麟瓜，让我看看熟没熟。',
                '8424，挑个甜的让我看看。',
                '本地西瓜就行，让我看看。'
            ],
            confirm: [
                '挑好了？让我看看。',
                '就它了，我看看秤准不准。',
                '行，称吧，我看着呢。'
            ],
            foundRaw: [
                '不要啊！这瓜是生的！',
                '这瓜没熟你也敢卖？',
                '你给我生瓜？我阿伟都说不行。'
            ],
            foundMagnet: [
                '这秤有问题！让我看看！',
                '称不对，你以为我看不出来？',
                '这秤底下有东西吧？'
            ],
            satisfied: [
                '嗯，让我看看……不错，这瓜可以。',
                '行，下次带阿伟也来买。',
                '甜，老板够意思。'
            ],
            leave: ['走了，下次带人来。', '回见。', '不错，走了。']
        }
    },

    // 刘海柱
    liuHaizhu: {
        id: 'liuHaizhu',
        name: '刘海柱',
        title: '东北大哥',
        imageUrl: 'images/customers/haizhu.jpg',
        avatarUrl: 'images/customers/haizhu_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #37474F 0%, #546E7A 50%, #78909C 100%)',
        svgAvatar: 'strong',
        description: '东北纯爷们，话少人狠，一言不合就掀摊',
        memeSource: '电影《扫毒》',
        memeExplain: '出自2013年电影《扫毒》，张家辉饰演的角色经典台词"段坤我吃定了，耶稣也留不住他，我说的！"因霸气十足在网络上走红，"阿伟已经死了，你挑的嘛偶像"等台词被广泛模仿和二次创作，成为B站鬼畜区经典素材。',
        suspicion: 0.55,
        difficulty: 'hard',
        mood: 'serious',
        priceSensitivity: 0.60,
        preferredTypes: ['normal', 'black', 'qilin'],
        dialogs: {
            greet: [
                '老板，来个瓜。别整那没用的，要甜的。',
                '整一个瓜，利索儿的。',
                '买瓜，快点儿。'
            ],
            choose: [
                '本地西瓜来一个。',
                '黑美人整一个。',
                '麒麟瓜，挑个甜的。'
            ],
            confirm: [
                '就这个，称称。',
                '麻溜儿的，称吧。',
                '行，称。'
            ],
            foundRaw: [
                '你搁这儿糊弄谁呢？这瓜没熟！',
                '生瓜你也敢卖？是不是找削？',
                '这瓜得退，听见没？'
            ],
            foundMagnet: [
                '秤不准，重称。',
                '你小子动秤了是吧？',
                '这秤底下垫东西了，当我瞎？'
            ],
            satisfied: [
                '还行。',
                '嗯，凑合。',
                '瓜不错。'
            ],
            leave: ['走了。', '行，回了。', '嗯。']
        }
    },

    // 诸葛亮
    zhugeliang: {
        id: 'zhugeliang',
        name: '诸葛亮',
        title: '卧龙先生',
        imageUrl: 'images/customers/zgl.jpg',
        avatarUrl: 'images/customers/zgl_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #1565C0 0%, #42A5F5 50%, #90CAF9 100%)',
        svgAvatar: 'old',
        description: '手持羽扇的卧龙先生，算无遗策，舌战群儒',
        memeSource: '电视剧《三国演义》',
        memeExplain: '出自1994年电视剧《三国演义》，唐国强饰演的诸葛亮"卧龙先生"形象深入人心。"舌战群儒""空城计""我从未见过有如此厚颜无耻之人"等经典桥段在B站被广泛二创，是鬼畜区经久不衰的素材来源。',
        suspicion: 0.90,
        difficulty: 'hard',
        mood: 'sharp',
        priceSensitivity: 0.90,
        preferredTypes: ['8424', 'seedless', 'qilin'],
        dialogs: {
            greet: [
                '亮闻此处有好瓜，特来一观。',
                '久闻瓜摊大名，今日特来叨扰。',
                '此行不为别事，只为求一颗好瓜。'
            ],
            choose: [
                '8424西瓜，想必不差。',
                '无子西瓜，省却许多麻烦。',
                '麒麟瓜，祈望不负其名。'
            ],
            confirm: [
                '亮自有计较，便择此瓜。',
                '观其形，察其色，此瓜可矣。',
                '就它了，且称来。'
            ],
            foundRaw: [
                '我从未见过有如此——生涩之瓜！',
                '此瓜未熟而欺客，非君子所为也。',
                '亮平生最恶以次充好之徒。'
            ],
            foundMagnet: [
                '此秤似有蹊跷，亮虽不才，亦能察之。',
                '秤上做了手脚？亮早已算到。',
                '雕虫小技，岂能瞒我？',
                '亮夜观天象，便知此秤有异——吸铁石藏于何处，速速交出！',
                '尔之诡计，亮一目了然。此物在秤底，欺瞒不了卧龙！',
                '兵法云：知己知彼，百战不殆。你这吸铁石之计，亮已洞察无遗。'
            ],
            satisfied: [
                '善！此瓜甘甜，不负所望。',
                '瓜味醇美，可配得上一句好。',
                '悠悠苍天，此瓜真乃佳品。'
            ],
            leave: ['后会有期。', '告辞。', '亮去也。']
        }
    },

    // 百万英镑主角：亨利
    henry: {
        id: 'henry',
        name: '亨利',
        title: '百万富翁',
        imageUrl: 'images/customers/henli.jpg',
        avatarUrl: 'images/customers/henli_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #3E2723 0%, #5D4037 50%, #795548 100%)',
        svgAvatar: 'vendor',
        description: '手持百万英镑支票的美国绅士，花钱从不看价格',
        memeSource: '电影《百万英镑》',
        memeExplain: '出自1954年电影《百万英镑》，改编自马克·吐温同名小说。主角亨利凭借一张百万英镑支票，从流落街头的乞丐变为众人巴结的对象。该片在B站鬼畜区因主角"花钱不看价格"的豪横形象被广泛二次创作。',
        suspicion: 0.1,
        difficulty: 'easy',
        mood: 'confident',
        priceSensitivity: 0.20,
        preferredTypes: ['8424', 'seedless', 'tefeng'],
        dialogs: {
            greet: [
                'Good afternoon！老板，听说你的西瓜很有名？',
                '噢，这真是个漂亮的瓜摊！麻烦给我挑一个最好的。',
                '你好老板，请给我你们这里最贵的瓜。'
            ],
            choose: [
                '来一个8424西瓜，听说是最好的品种。',
                '无子西瓜？听起来很方便，来一个。',
                '特小凤，这个名字很有趣，我要试试。'
            ],
            confirm: [
                '不必称了，直接告诉我价格就好。',
                '多少钱？噢，对于这张支票来说只是个小数目。',
                '挑好了？请直接打包吧。'
            ],
            foundRaw: [
                '噢我的天，这个西瓜似乎不太对。',
                '等等，这瓜的品质与它的名声不符啊。',
                '老板，这可不是我期待的质量。'
            ],
            foundMagnet: [
                '我似乎注意到秤有点问题。',
                '秤不准，这在我的国家可是要进法庭的。',
                '麻烦重新称一下好吗？'
            ],
            satisfied: [
                '浇上浓浓的西瓜汁，Wonderful！这绝对值这个价钱。',
                '太美味了，浇上浓浓的西瓜汁，我会向所有朋友推荐的。',
                'Excellent！浇上浓浓的西瓜汁，完美的西瓜。'
            ],
            leave: ['Cheers！', 'Good day！', 'Thank you，再见！']
        }
    },

    // 元首
    fuehrer: {
        id: 'fuehrer',
        name: '元首',
        title: '领袖',
        imageUrl: 'images/customers/yuanshou.jpg',
        avatarUrl: 'images/customers/yuanshou_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #4E342E 0%, #6D4C41 50%, #8D6E63 100%)',
        svgAvatar: 'tough',
        description: '来自柏林的暴怒元首，一言不合就拍桌子咆哮',
        memeSource: '电影《帝国的毁灭》',
        memeExplain: '出自2004年德国电影《帝国的毁灭》，其中希特勒对高官训话的片段被中外网友制作成大量鬼畜视频，"元首的愤怒"是B站建站初期最早、最火的鬼畜素材之一，各种神调音和神空耳让这段片段成为经久不衰的经典梗。',
        suspicion: 0.85,
        difficulty: 'boss',
        mood: 'angry',
        priceSensitivity: 0.70,
        preferredTypes: ['normal', 'black', 'qilin'],
        dialogs: {
            greet: [
                '我到河北省来！卖瓜的！我要一个西瓜！',
                '我到河北省来——就是为了买个好瓜！',
                '喂！这瓜摊谁负责？！给我挑最好的！'
            ],
            choose: [
                '本地西瓜！现在！立刻！马上！',
                '黑美人！我要黑美人！',
                '麒麟瓜！必须是熟的！'
            ],
            confirm: [
                '快点称！我没时间跟你耗！',
                '赶紧称！别让我等！',
                '称！现在！'
            ],
            foundRaw: [
                '生瓜？！你敢卖我生瓜？！这是背叛！！',
                '我不接受生瓜！绝不接受！！',
                '你这个骗子！骗子！！渣渣！！'
            ],
            foundMagnet: [
                '作弊？！你在我的眼皮底下作弊？！不可饶恕！！',
                '这秤被动了手脚！！都给我滚出去！！',
                '有人动了秤！查！！给我查！！'
            ],
            satisfied: [
                '很好，总算有一件顺心的事。',
                '这瓜，还不错，算你过关。',
                '嗯……可以，你可以留下。'
            ],
            leave: ['散了！都散了！', '走了。', '哼！']
        }
    },

    // 金坷垃：非洲黑人与日本人的肥料争夺战
    jinkela: {
        id: 'jinkela',
        name: '金坷垃',
        title: '肥料争夺者',
        imageUrl: 'images/customers/jkl.jpg',
        avatarUrl: 'images/customers/jkl_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #8D6E63 0%, #A1887F 50%, #D7CCC8 100%)',
        svgAvatar: 'neutral',
        description: '来自非洲和日本的两个男人，为一个瓜大打出手',
        memeSource: '化肥广告·金坷垃',
        memeExplain: '一款化肥产品的电视广告，因夸大宣传"一袋能顶两袋用"、演员演技浮夸，被B站UP主制作大量鬼畜视频嘲讽，成为B站早期最经典的鬼畜素材之一。"金坷垃"后续成为B站鬼畜区的代名词，相关创作持续多年。',
        suspicion: 0.55,
        difficulty: 'medium',
        mood: 'angry',
        priceSensitivity: 0.85,
        preferredTypes: ['normal', 'black', 'raw'],
        dialogs: {
            greet: [
                '金坷垃！金坷垃！我要金坷垃！！',
                '肥料掺了金坷垃，一袋能顶两袋撒！',
                '你们两个怎么又吵起来了？再吵别买瓜了！'
            ],
            choose: [
                '这个本地瓜必须掺金坷垃！不发达，我要金坷垃！',
                '黑美人能顶两袋瓜，非洲农业不发达！',
                '随便！只要能掺金坷垃就行！'
            ],
            confirm: [
                '称！快点称！我们要去抢金坷垃了！',
                '别磨蹭！金坷垃不等人！',
                '你们就为个瓜抢成这样？快称！'
            ],
            foundRaw: [
                '这个生瓜蛋子……非洲农业不发达！',
                '生瓜？！我的庄稼也需要好瓜！',
                '肥料掺了金坷垃都没用啊这生瓜！'
            ],
            foundMagnet: [
                '你这秤吸了金坷垃了？！不对！！',
                '一袋能吸两袋称？！作弊！！',
                '不发达！！这群怎么不对劲！！'
            ],
            satisfied: [
                '金坷垃！这瓜掺了金坷垃吧这么甜！',
                '一袋瓜能顶两袋吃，好！',
                '有了这瓜，我们回去种地了！金坷垃！！'
            ],
            leave: ['金坷垃！！', '走了，抢金坷垃去了！', '不发达！！']
        }
    },

    // 孙笑川：抽象带师
    sunxiaochuan: {
        id: 'sunxiaochuan',
        name: '孙笑川',
        title: '带师兄',
        imageUrl: 'images/customers/sxc.jpg',
        avatarUrl: 'images/customers/sxc_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #424242 0%, #616161 50%, #757575 100%)',
        svgAvatar: 'neutral',
        description: '抽象工作室带师兄，全网背锅第一人',
        memeSource: '网络主播·抽象工作室',
        memeExplain: '网络主播孙笑川，微博昵称"带带大师兄"，网友习惯将各种网络事件恶搞到他名头上，被称为"网络第一背锅侠"。其所在的"抽象工作室"衍生出被称为"抽象文化"的网络亚文化，相关黑话和表情包成为网络流行语。',
        suspicion: 0.55,
        difficulty: 'medium',
        mood: 'neutral',
        priceSensitivity: 0.65,
        preferredTypes: ['normal', 'seedless', 'raw'],
        dialogs: {
            greet: [
                '你是真的牛皮，你这瓜摊开这儿。',
                '老板，我来买瓜，你可别坑我。',
                '我佛了，天这么热，来个瓜吧。'
            ],
            choose: [
                '来个本地瓜吧，没那么多事。',
                '无子西瓜来一个，省事儿。',
                '嗐，随便来一个吧。'
            ],
            confirm: [
                '就这个吧，赶紧称。',
                '行吧行吧，称一下。',
                '那可真是有够好笑的呢，这瓜看着还行。'
            ],
            foundRaw: [
                '你是真的牛皮，拿生瓜糊弄我呢？',
                '我佛了，这瓜生的。',
                '那可真是有够好笑的呢，生瓜也敢拿出来。'
            ],
            foundMagnet: [
                '你是真的牛皮，秤上有东西吧？',
                '我佛了，这秤不对劲。',
                '那可真是有够好笑的呢，你做手脚。'
            ],
            satisfied: [
                '你是真的牛皮，瓜挺甜的。',
                '行，这波不亏。',
                '可以，下次还来。'
            ],
            leave: ['我佛了，走了。', '行吧，回了。', '走了走了。']
        }
    },

    // 大力哥（丽丽）：大力出奇迹
    dailige: {
        id: 'dailige',
        name: '大力哥',
        title: '药水哥',
        imageUrl: 'images/customers/dali.jpg',
        avatarUrl: 'images/customers/dali_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #3E2723 0%, #5D4037 50%, #795548 100%)',
        svgAvatar: 'neutral',
        description: '东北狠人，不喝大力浑身难受',
        memeSource: '网络新闻采访·大力哥',
        memeExplain: '东北网红"大力哥"，因服用止咳药水"大力"上瘾十余年，在采访中说出"不喝大力浑身难受""大力出奇迹"等魔性台词走红网络。采访视频因语言风格独特、内容荒诞被B站广泛传播和二次创作。',
        suspicion: 0.35,
        difficulty: 'easy',
        mood: 'dazed',
        priceSensitivity: 0.30,
        preferredTypes: ['normal', 'raw', 'black'],
        dialogs: {
            greet: [
                '老板，大力出奇迹……给我来个瓜。',
                '一天不买瓜……我浑身难受。',
                '嘿老板，给整个瓜，必须得甜。'
            ],
            choose: [
                '本地西瓜来一个，必须大力。',
                '生瓜也能吃，我啥都行。',
                '黑美人？行，试试。'
            ],
            confirm: [
                '就这个，称，大力。',
                '赶紧的吧，我等不及了。',
                '称吧称吧，我相信你。'
            ],
            foundRaw: [
                '生瓜？也行，大力出奇迹嘛。',
                '没事，生的也能吃，我啥没吃过。',
                '没关系，习惯了。'
            ],
            foundMagnet: [
                '这秤……不太对劲啊老铁。',
                '称有问题吧？别整我。',
                '你秤上垫了啥？'
            ],
            satisfied: [
                '甜！这一天没白来。',
                '好瓜好瓜，大力！',
                '可以，这瓜有劲。'
            ],
            leave: ['走了，大力去了。', '回见啊老板。', '走了！']
        }
    },

    // 神鹰哥：黑超神鹰
    shenying: {
        id: 'shenying',
        name: '神鹰',
        title: '黑超哥',
        imageUrl: 'images/customers/sy.jpg',
        avatarUrl: 'images/customers/sy_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #1A1A1A 0%, #333333 50%, #4D4D4D 100%)',
        svgAvatar: 'tough',
        description: '黑超墨镜神鹰哥，气场碾压一条街',
        memeSource: '快手主播·神鹰法师',
        memeExplain: '快手主播@神鹰法师，绰号"黑手哥"，以黑超墨镜造型和狰狞表情走红。经典台词"敢不敢跟我比划比划"在B站被广泛传播和二次创作，其视频因东北话风格和夸张表情成为鬼畜区热门素材。',
        suspicion: 0.5,
        difficulty: 'medium',
        mood: 'serious',
        priceSensitivity: 0.5,
        preferredTypes: ['qilin', '8424', 'normal'],
        dialogs: {
            greet: [
                '（推墨镜）老板，来个好瓜，别整虚的。',
                '这瓜摊，我看着不错。来一个。',
                '兄弟，挑瓜，要最好的。'
            ],
            choose: [
                '麒麟瓜，听说不错。',
                '8424来一个。',
                '本地瓜就行，别整花里胡哨的。'
            ],
            confirm: [
                '就这个，称。',
                '行，称吧。',
                '利索点，称。'
            ],
            foundRaw: [
                '这瓜不行，换。',
                '生的，你糊弄谁？',
                '拿回去，这个不要。'
            ],
            foundMagnet: [
                '这秤有问题，重来。',
                '别跟我整这套，秤不准。',
                '你动的秤是吧？'
            ],
            satisfied: [
                '行，可以。',
                '不错，下次还找你。',
                '好瓜，走了。'
            ],
            leave: ['走了。', '回见。', '撤。']
        }
    },

    // 卢本伟：五五开
    lubenwei: {
        id: 'lubenwei',
        name: '卢本伟',
        title: '五五开',
        imageUrl: 'images/customers/lbw.jpg',
        avatarUrl: 'images/customers/lbw_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 50%, #1976D2 100%)',
        svgAvatar: 'young',
        description: '前LOL职业选手，全体起立！',
        memeSource: '前LOL职业选手·五五开',
        memeExplain: '前英雄联盟职业选手卢本伟，ID为"White"，因采访时说"和Faker五五开"得名"五五开"。退役后成为主播，"全体起立""给爷笑一个"等直播梗在B站广泛传播。2017年因直播绝地求生被疑开挂封号，相关事件成为电竞圈最大争议之一。',
        suspicion: 0.5,
        difficulty: 'medium',
        mood: 'confident',
        priceSensitivity: 0.55,
        preferredTypes: ['8424', 'seedless', 'qilin'],
        dialogs: {
            greet: [
                '全体起立！老板，给我来个瓜！',
                '兄弟，你这瓜摊，有点东西啊。来一个！',
                '给阿姨倒一杯卡布奇诺……啊不是，给我来个好瓜。'
            ],
            choose: [
                '8424，这个品种好。',
                '无子西瓜来一个，我赶时间打比赛。',
                '麒麟瓜，来个甜的。'
            ],
            confirm: [
                '就这个，称，十七张牌你能秒我？——啊说错了。',
                '行，称吧，别墨迹。',
                '赶紧的，我直播还开着呢。'
            ],
            foundRaw: [
                '十七张牌你能秒我？！你能秒杀我？！——这生瓜就能！',
                '这瓜生的！我八百万粉丝看着呢！',
                '兄弟你逗我呢？这瓜没熟！'
            ],
            foundMagnet: [
                '我玩LOL这么多年，你骗不了我！这秤有问题！',
                '兄弟，你这是在开挂啊！',
                '作弊！给我重新称！'
            ],
            satisfied: [
                '好瓜！全体起立！鼓掌！',
                '这瓜可以，兄弟们刷一波666。',
                '不错不错，正好打完比赛吃。'
            ],
            leave: ['走了，开播去了！', '全体起立，撤退！', '队伍散了，走了。']
        }
    },

    // 刀哥：只玩真实
    daoge: {
        id: 'daoge',
        name: '刀哥',
        title: '好果汁厂长',
        imageUrl: 'images/customers/daoge.jpg',
        avatarUrl: 'images/customers/daoge_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #B71C1C 0%, #D32F2F 50%, #E53935 100%)',
        svgAvatar: 'tough',
        description: '只玩真实！快手四大狠人之一，好果汁厂长',
        memeSource: '快手东北狠活系主播·刀哥',
        memeExplain: '刀哥本名关瑞生，快手东北"狠活儿"系主播，与虎哥、蛇哥、邪哥并称"快手四大狠人"，绰号FW刀（废物刀）、"好果汁厂长"。早年靠整蛊、自残等无极限行为博眼球，转战B站后以"揭秘狠活儿"系列爆火，经典名句"只玩真实""你有活儿你玩啊？上次咬个打火机，号封一个月，钱扣了700多"在B站广为流传，被弹幕称为"传世经典"。',
        suspicion: 0.45,
        difficulty: 'medium',
        mood: 'excited',
        priceSensitivity: 0.6,
        preferredTypes: ['normal', 'raw', 'black'],
        dialogs: {
            greet: [
                '老板来个瓜！刀哥只玩真实的！',
                '你这瓜摊整挺好！来个瓜！',
                '老板！给我整一个瓜，别整虚的！'
            ],
            choose: [
                '本地西瓜！只玩真实！',
                '黑美人！这个整挺好！',
                '来个生瓜也行，刀哥什么都敢整！'
            ],
            confirm: [
                '整挺好！称吧！只玩真实！',
                '就这个！快称！',
                '快称！小毛驴炖土豆等着我呢！'
            ],
            foundRaw: [
                '生瓜？！刀哥也敢整！',
                '没事！生瓜刀哥也吃！只玩真实！',
                '生瓜也整！刀哥怕过啥？'
            ],
            foundMagnet: [
                '这秤有问题吧！只玩真实！',
                '你作弊！刀哥看出来了！',
                '重称！别整虚的！'
            ],
            satisfied: [
                '这瓜甜！整挺好！',
                '好瓜好瓜！好果汁！',
                '整挺好！刀哥满意了！'
            ],
            leave: ['走了！只玩真实！', '撤！', '好果汁厂长走了！']
        }
    },

    // 老八：秘制小汉堡
    laoba: {
        id: 'laoba',
        name: '老八',
        title: '美食家',
        imageUrl: 'images/customers/laoba.jpg',
        avatarUrl: 'images/customers/laoba_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #F57F17 0%, #FBC02D 50%, #FDD835 100%)',
        svgAvatar: 'neutral',
        description: '一日三餐没烦恼，老八秘制小汉堡',
        memeSource: '快手网红·老八',
        memeExplain: '快手平台网红老八，以猎奇吃播走红，"一日三餐没烦恼，老八秘制小汉堡"是其标志性台词。因在厕所吃异食等猎奇行为引发争议，但也因此成为B站鬼畜区经典素材，"老八秘制小汉堡"被广泛传播和恶搞。',
        suspicion: 0.3,
        difficulty: 'easy',
        mood: 'cheerful',
        priceSensitivity: 0.4,
        preferredTypes: ['normal', 'seedless', 'raw'],
        dialogs: {
            greet: [
                '一日三餐没烦恼！老板，给我来个瓜！',
                '老八秘制小汉堡！啊不是，来个好瓜！',
                '既实惠还管饱！你这瓜行不行啊？'
            ],
            choose: [
                '本地西瓜来一个，造它就完了！',
                '无子西瓜方便，安排！',
                '生瓜也行，我啥都能造！'
            ],
            confirm: [
                '就这个！造它就完了！',
                '奥利给！称了！',
                '干就完了！称！'
            ],
            foundRaw: [
                '这瓜有点生……但也能造！',
                '生瓜？没关系，老八专造这个。',
                '奥利给了兄弟们，生的我也吃。'
            ],
            foundMagnet: [
                '你这秤不实在啊兄弟。',
                '老八看出来了，秤上有猫腻。',
                '不老实，重称！'
            ],
            satisfied: [
                '奥利给！这瓜甜得很！',
                '一日三餐有瓜吃，没烦恼！',
                '造完了！好瓜！'
            ],
            leave: ['奥利给！走了！', '造完了，撤！', '老八走了！']
        }
    },

    // 虎哥：东北狠人
    huge: {
        id: 'huge',
        name: '虎哥',
        title: '东北大哥',
        imageUrl: 'images/customers/huge.jpg',
        avatarUrl: 'images/customers/huge_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #212121 0%, #424242 50%, #616161 100%)',
        svgAvatar: 'strong',
        description: '啥也不是！安排！东北纯爷们',
        memeSource: '快手东北主播·虎哥',
        memeExplain: '快手平台东北主播虎哥，"啥也不是！安排！"是其口头禅，也是"整活"一词的代表人物。因在大街上故意喊"我是个sb"衍生出"伞兵"梗（拼音简称sb），相关视频在B站被广泛传播和二次创作。',
        suspicion: 0.6,
        difficulty: 'hard',
        mood: 'angry',
        priceSensitivity: 0.65,
        preferredTypes: ['normal', 'black', 'qilin'],
        dialogs: {
            greet: [
                '你瞅啥？我来买个瓜。',
                '来，给我整个瓜，安排。',
                '老板，挑个瓜，别整那没用的。'
            ],
            choose: [
                '本地瓜来一个，安排。',
                '黑美人整一个。',
                '麒麟瓜，挑好的。'
            ],
            confirm: [
                '就这个，安排上。',
                '称，快点的。',
                '别墨迹，安排。'
            ],
            foundRaw: [
                '啥也不是！生瓜你也敢卖？',
                '你搁这糊弄谁呢？安排你信不信？',
                '这瓜生的！重新给我整！'
            ],
            foundMagnet: [
                '这秤啥也不是！重来！',
                '你动手脚了是吧？安排你！',
                '称有问题，当我瞎？'
            ],
            satisfied: [
                '可以，这瓜安排得明白。',
                '行，这回不啥也不是了。',
                '瓜不错，走了。'
            ],
            leave: ['安排完了，走了。', '行，走了。', '啥也不是，撤了。']
        }
    },

    // 师爷：让子弹飞
    shiye: {
        id: 'shiye',
        name: '师爷',
        title: '县长师爷',
        imageUrl: 'images/customers/shiye.jpg',
        avatarUrl: 'images/customers/shiye_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #5D4037 0%, #795548 50%, #8D6E63 100%)',
        svgAvatar: 'old',
        description: '吃着火锅唱着歌来买瓜的汤师爷',
        memeSource: '电影《让子弹飞》',
        memeExplain: '出自2010年姜文导演电影《让子弹飞》，葛优饰演的汤师爷经典形象深入人心。"吃着火锅唱着歌就被劫了""你给我翻译翻译什么叫惊喜"等台词成为网络名梗，该电影是B站鬼畜区经久不衰的素材来源，相关二创持续至今。',
        suspicion: 0.6,
        difficulty: 'hard',
        mood: 'sly',
        priceSensitivity: 0.35,
        preferredTypes: ['8424', 'qilin', 'seedless'],
        dialogs: {
            greet: [
                '我来鹅城只办三件事：买瓜，买瓜，还是TMD买瓜！',
                '老板，你这瓜摊，不寒碜吧？',
                '挣钱嘛，卖瓜，不寒碜。给我来一个。'
            ],
            choose: [
                '步子迈大了容易扯着蛋——挑个8424吧。',
                '麒麟瓜？翻来覆去睡不着，就它了。',
                '无子西瓜，省得吐籽，公平！'
            ],
            confirm: [
                '称吧，让我看看这秤准不准。',
                '别蒙我，我这人眼尖着呢。',
                '就这个，称完我还要回去吃火锅呢。'
            ],
            foundRaw: [
                '这瓜生的？！寒碜！很TMD寒碜！',
                '生瓜？！你不老实！我可是县长！',
                '拿生瓜糊弄我？你这不是欺负老实人吗？！'
            ],
            foundMagnet: [
                '这秤不老实啊，你小子有问题。',
                '你这跟我玩花样呢？我可是师爷。',
                '称有问题，我给你翻译翻译：骗人！'
            ],
            satisfied: [
                '这瓜好，吃着火锅唱着歌来买的，值！',
                '不错，这生意做得，不寒碜。',
                '好瓜！下次带张麻子也来。'
            ],
            leave: ['走了，吃着火锅唱着歌回去了。', '散了！', '回鹅城了！']
        }
    },

    // 吔屎拉嘞：梁非凡
    yssl: {
        id: 'yssl',
        name: '梁非凡',
        title: '吔屎啦你',
        imageUrl: 'images/customers/yssl.jpg',
        avatarUrl: 'images/customers/yssl_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #1A237E 0%, #283593 50%, #3949AB 100%)',
        svgAvatar: 'angry',
        description: 'TVB经典反派，一言不合就吔屎',
        memeSource: 'TVB剧集《巾帼枭雄之义海豪情》',
        memeExplain: '出自TVB经典剧集《巾帼枭雄之义海豪情》，邓萃雯饰演的郑九妹与黎耀祥饰演的梁非凡有大量对手戏。"吔屎啦你"这句台词因演员的表情和语气极具感染力，在B站被做成鬼畜素材广为流传，成为表达愤怒和不屑的经典弹幕梗。',
        suspicion: 0.7,
        difficulty: 'hard',
        mood: 'angry',
        priceSensitivity: 0.5,
        preferredTypes: ['seedless', 'qilin'],
        dialogs: {
            greet: [
                '吔屎啦你！这瓜怎么卖？',
                '老板你老实点，小心我吔屎啦你！',
                '我梁非凡来做生意，别给我耍花样！'
            ],
            choose: [
                '来个无子的，少给我找事。',
                '麒麟瓜！就要这个！',
                '随便，反正别拿生瓜糊弄我。'
            ],
            confirm: [
                '就这个，称给我看准点。',
                '行，赶紧称！',
                '快点啦，我没时间跟你耗！'
            ],
            foundRaw: [
                '吔屎啦你！生瓜！',
                '你吔屎啦！拿生瓜给我？',
                '我吔屎啦你！退钱！'
            ],
            foundMagnet: [
                '吔屎啦你！秤有问题！',
                '你做手脚？吔屎啦你！',
                '这秤不对劲！我吔屎啦你！'
            ],
            satisfied: [
                '行，瓜不错，走了。',
                '这还差不多，吔屎啦再见。',
                '好，下次再来。'
            ],
            leave: ['吔屎啦你！走了！', '回见了您嘞！', '告辞！']
        }
    },

    // Pineapple：菠萝头
    pineapple: {
        id: 'pineapple',
        name: 'Pineapple',
        title: '猛男菠萝头',
        imageUrl: 'images/customers/pineapple.jpg',
        avatarUrl: 'images/customers/pineapple_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #FFD600 0%, #FFAB00 50%, #FF6F00 100%)',
        svgAvatar: 'cool',
        description: '魔性猛男跳舞菠萝头',
        memeSource: '猛男跳舞系列',
        memeExplain: '源自国外网友上传的魔性舞蹈视频，一位戴菠萝头套的猛男跳着洗脑舞蹈。视频传入国内后被B站UP主大量二次创作，加入各种BGM和特效，成为鬼畜区经典素材。其夸张的动作和荒诞的形象常被用于表达"快乐就完事了"的情绪。',
        suspicion: 0.2,
        difficulty: 'easy',
        mood: 'happy',
        priceSensitivity: 0.4,
        preferredTypes: ['normal', 'black'],
        dialogs: {
            greet: [
                '哟吼！老板来买瓜啦！',
                'Pineapple来也！来个瓜！',
                '哈喽！猛男来买瓜啦！'
            ],
            choose: [
                '随便来一个吧，菠萝头不挑！',
                '本地瓜就行，猛男从不挑食！',
                '黑美人？听起来酷，就它了！'
            ],
            confirm: [
                'OK！就这个，称吧！',
                '没问题，称！',
                '猛男确认！'
            ],
            foundRaw: [
                '嗐，生瓜？也行！',
                '生的？无所谓！',
                '哈，生瓜也能吃！'
            ],
            foundMagnet: [
                '诶？秤好像有点问题？',
                '这秤是不是坏了？',
                '嗯？有点不对劲啊。'
            ],
            satisfied: [
                '哦吼！瓜不错！',
                'Nice！猛男认证！',
                '好瓜！下次还来！'
            ],
            leave: ['猛男撤退！', 'Pineapple走啦！', '拜拜！']
        }
    },

    // 影流之王：分身跳舞
    yingliu: {
        id: 'yingliu',
        name: '影流之王',
        title: '分身舞者',
        imageUrl: 'images/customers/yingliu.jpg',
        avatarUrl: 'images/customers/yingliu_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #311B92 0%, #4527A0 50%, #5E35B1 100%)',
        svgAvatar: 'cool',
        description: '影流之主，三大分身齐舞',
        memeSource: '抖音·土味舞蹈·影流之主',
        memeExplain: '源自抖音上一位使用分身特效跳舞的博主，三个分身同步跳着土味舞蹈，配上"如果这就是你分手的借口"等魔性BGM。该视频在B站被大量搬运和二次创作，"影流之主"成为土味文化的代表梗，相关"武魂融合""真身现身"等二创也广为流传。',
        suspicion: 0.3,
        difficulty: 'easy',
        mood: 'cool',
        priceSensitivity: 0.4,
        preferredTypes: ['8424', 'qilin', 'seedless'],
        dialogs: {
            greet: [
                '影流之主，前来买瓜！',
                '我乃影流之王，老板给个面子。',
                '来也！分身出动！'
            ],
            choose: [
                '8424！本座就要这个！',
                '麒麟瓜，配得上本座的身份。',
                '无子的，分身们都不用吐籽。'
            ],
            confirm: [
                '称！让本座看看斤两。',
                'OK，分身确认！',
                '就这个！武魂融合！'
            ],
            foundRaw: [
                '生瓜？本座不在意。',
                '嗐，影流之主什么都吃。',
                '没事，本座不挑。'
            ],
            foundMagnet: [
                '这秤……有分身？',
                '不对劲！',
                '你小子玩花样？'
            ],
            satisfied: [
                '好！不愧是本座看中的瓜！',
                '不错，影流认证！',
                '好瓜！分身都满意！'
            ],
            leave: ['影流撤退！', '真身归位！', '分身归山！']
        }
    },

    // 阿诺：终结者
    arnold: {
        id: 'arnold',
        name: '阿诺',
        title: '终结者',
        imageUrl: 'images/customers/arnold.jpg',
        avatarUrl: 'images/customers/arnold_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #212121 0%, #424242 50%, #616161 100%)',
        svgAvatar: 'cool',
        description: '我会回来的终结者',
        memeSource: '电影《终结者》',
        memeExplain: '出自施瓦辛格主演的经典科幻电影《终结者》系列，"I will be back"（我会回来的）是该系列最经典的台词，被无数次恶搞和二次创作。施瓦辛格本人也曾在中国综艺节目上重现这句台词，使其成为B站鬼畜区的常青素材。',
        suspicion: 0.4,
        difficulty: 'medium',
        mood: 'cool',
        priceSensitivity: 0.5,
        preferredTypes: ['seedless', 'qilin'],
        dialogs: {
            greet: [
                "I'll be back. 给我来一个瓜。",
                '终结者前来买瓜。',
                '老板，我是来买瓜的。'
            ],
            choose: [
                '无子的，T-800不用吐籽。',
                '麒麟瓜，配得上终结者。',
                '就这个，我的判断不会错。'
            ],
            confirm: [
                '称吧，精确到克。',
                'OK。',
                '确认。'
            ],
            foundRaw: [
                '生瓜？……我会回来的。',
                '……记住了。',
                '不愉快，但我会再来。'
            ],
            foundMagnet: [
                '你被骗了。',
                '你的套路被终结了。',
                '……我会回来找你算账的。'
            ],
            satisfied: [
                'Good. 终结者认证。',
                '不错。下次见。',
                "It's good. I'll be back."
            ],
            leave: ["I'll be back.", '再见。', '走了。']
        }
    },

    // 谭警官：二仙桥大爷
    tanjing: {
        id: 'tanjing',
        name: '谭警官',
        title: '二仙桥大爷',
        imageUrl: 'images/customers/tanjing.jpg',
        avatarUrl: 'images/customers/tanjing_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #1565C0 0%, #1976D2 50%, #2196F3 100%)',
        svgAvatar: 'neutral',
        description: '到二仙桥走成华大道',
        memeSource: '《谭谈交通》·谭乔',
        memeExplain: '出自成都电视台《谭谈交通》节目，主持人谭乔拦下一位骑电瓶车的大爷，问他去哪，大爷说"到二仙桥"。谭乔问"该走哪条道？"，大爷说"走成华大道"。这段对话因大爷慢条斯理又不失条理的回答成为B站鬼畜经典，"二仙桥""成华大道"成为网络热梗。',
        suspicion: 0.45,
        difficulty: 'medium',
        mood: 'confused',
        priceSensitivity: 0.5,
        preferredTypes: ['normal', 'seedless'],
        dialogs: {
            greet: [
                '老板，我到二仙桥，走成华大道。',
                '谭警官来买瓜，规矩点。',
                '你这瓜摊该走哪条道？'
            ],
            choose: [
                '到二仙桥，本地瓜。',
                '走成华大道，无子瓜。',
                '随便吧，瓜保熟吗？'
            ],
            confirm: [
                '称吧，我看着呢。',
                'OK，赶紧的。',
                '快点，我还有事。'
            ],
            foundRaw: [
                '你这瓜保熟吗？',
                '生瓜？该走哪条道？',
                '不熟！这下麻烦了。'
            ],
            foundMagnet: [
                '你做手脚？谭警官看着呢！',
                '这秤不对劲！',
                '你小子有问题！'
            ],
            satisfied: [
                '不错，瓜保熟！',
                '成华大道认证！',
                '行，下次还来。'
            ],
            leave: ['到二仙桥了！', '走了，走成华大道。', '回见了您嘞！']
        }
    },

    // 金馆长：崔成国
    jinguan: {
        id: 'jinguan',
        name: '金馆长',
        title: '韩国影帝',
        imageUrl: 'images/customers/jinguan.jpg',
        avatarUrl: 'images/customers/jinguan_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #E65100 0%, #EF6C00 50%, #F57C00 100%)',
        svgAvatar: 'happy',
        description: '呲牙笑表情包鼻祖',
        memeSource: '韩国电影《金馆长对金馆长对金馆长》',
        memeExplain: '出自2007年韩国动作喜剧《金馆长对金馆长对金馆长》，崔成国饰演的金馆长大笑的表情截图在国内疯传，成为中文互联网最早的表情包之一。该呲牙笑几乎可以应对任何聊天场景，至今仍是各平台聊天斗图的常客，被网友称为"表情包鼻祖"。',
        suspicion: 0.3,
        difficulty: 'easy',
        mood: 'happy',
        priceSensitivity: 0.3,
        preferredTypes: ['normal', 'black'],
        dialogs: {
            greet: [
                '哈哈哈！老板来买瓜！',
                '嘿嘿嘿！买瓜啦！',
                '笑一个！来买瓜！'
            ],
            choose: [
                '哈哈哈！本地瓜！',
                '嘿嘿！黑美人！',
                '笑一个！就这个！'
            ],
            confirm: [
                '哈哈哈！称吧！',
                '嘿嘿嘿！OK！',
                '笑一个！确认！'
            ],
            foundRaw: [
                '哈哈哈！生瓜也行！',
                '嘿嘿！没问题！',
                '笑一个！没事！'
            ],
            foundMagnet: [
                '哈哈哈！秤好像有问题？',
                '嘿嘿！不太对劲！',
                '笑一个！你小子！'
            ],
            satisfied: [
                '哈哈哈！好瓜！',
                '嘿嘿嘿！不错！',
                '笑一个！下次还来！'
            ],
            leave: ['哈哈哈！走了！', '嘿嘿！拜拜！', '笑一个！再见！']
        }
    },

    // 你被骗了：Rickroll
    rickroll: {
        id: 'rickroll',
        name: '你被骗了',
        title: 'Never Gonna Give You Up',
        imageUrl: 'images/customers/rickroll.jpg',
        avatarUrl: 'images/customers/rickroll_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #AD1457 0%, #C2185B 50%, #D81B60 100%)',
        svgAvatar: 'cool',
        description: '经典Rickroll整蛊',
        memeSource: 'Rick Astley《Never Gonna Give You Up》',
        memeExplain: '源自2007年4chan论坛的整蛊行为，发布虚假链接诱导他人点击，结果跳转到英国歌手Rick Astley的《Never Gonna Give You Up》MV。2008年扩散到YouTube，2009年前后传入B站，成为最经典的网络整蛊梗之一，"你被骗了"是网友发现真相后的常用调侃。',
        suspicion: 0.5,
        difficulty: 'medium',
        mood: 'sly',
        priceSensitivity: 0.4,
        preferredTypes: ['seedless', 'qilin'],
        dialogs: {
            greet: [
                '嘿，来买瓜啦~♪',
                '你被骗了！哈哈！',
                '点击这里有惊喜哦~'
            ],
            choose: [
                '推荐无子的哦~♪',
                '麒麟瓜！经典之选！',
                '点这里！就这个！'
            ],
            confirm: [
                '确认！你不会后悔的~♪',
                '点击这里！确认！',
                '你不会失望的~'
            ],
            foundRaw: [
                '你又被骗了~♪',
                '惊喜不？生瓜！',
                'Never gonna give you up~'
            ],
            foundMagnet: [
                '秤上的小把戏~♪',
                '你发现了！',
                '你又没被骗到~'
            ],
            satisfied: [
                '好瓜~♪',
                '你不会后悔的！',
                'Never gonna let you down~'
            ],
            leave: ['你被骗了！再见！', 'Never gonna say goodbye~', '♪~']
        }
    },

    // 猛男舞团
    mengnan: {
        id: 'mengnan',
        name: '猛男舞团',
        title: '土味新宝岛',
        imageUrl: 'images/customers/mengnan.jpg',
        avatarUrl: 'images/customers/mengnan_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #D84315 0%, #E64A19 50%, #F4511E 100%)',
        svgAvatar: 'happy',
        description: '猛男必跳新宝岛',
        memeSource: 'B站·猛男必跳新宝岛',
        memeExplain: '源自B站"猛男必跳新宝岛"系列活动，由各种猛男（肌肉男、工地小哥、大爷大妈）翻跳日本组合FUNKY MONKEY BABYS的《新宝岛》，因强烈的反差萌和魔性的舞步在B站爆火。该活动成为B站年度现象级梗，每隔一段时间就会有一波猛男翻跳视频涌现。',
        suspicion: 0.15,
        difficulty: 'easy',
        mood: 'happy',
        priceSensitivity: 0.3,
        preferredTypes: ['normal', 'black'],
        dialogs: {
            greet: [
                '哟吼！猛男来买瓜啦！',
                '来跳一段！买瓜！',
                '新宝岛！老板来啦！'
            ],
            choose: [
                '随便！猛男不挑！',
                '本地瓜！跟上节奏！',
                '黑美人！跳舞！'
            ],
            confirm: [
                'OK！跳起来！',
                '确认！新宝岛！',
                '嘿吼！称吧！'
            ],
            foundRaw: [
                '生瓜？无所谓！',
                '猛男什么都吃！',
                '继续跳！'
            ],
            foundMagnet: [
                '诶？',
                '这秤？',
                '嗯？'
            ],
            satisfied: [
                '好瓜！继续跳！',
                '新宝岛认证！',
                '猛男满意！'
            ],
            leave: ['猛男撤退！', '继续跳舞！', '下次还来！']
        }
    },

    // 哥谭噩梦：小丑
    gotham: {
        id: 'gotham',
        name: '哥谭噩梦',
        title: '犯罪王子',
        imageUrl: 'images/customers/gotham.jpg',
        avatarUrl: 'images/customers/gotham_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #4A148C 0%, #6A1B9A 50%, #7B1FA2 100%)',
        svgAvatar: 'angry',
        description: 'Why so serious?',
        memeSource: '电影《蝙蝠侠：黑暗骑士》·希斯·莱杰',
        memeExplain: '出自2008年诺兰执导的《蝙蝠侠：黑暗骑士》，希斯·莱杰饰演的小丑成为影史经典反派。其扭曲的笑容、疯狂的行为和"Why so serious?"等台词被大量截图、做成表情包。"小丑竟是我自己"更是成为B站经典语录，相关二创持续至今。',
        suspicion: 0.75,
        difficulty: 'hard',
        mood: 'angry',
        priceSensitivity: 0.3,
        preferredTypes: ['black', '8424'],
        dialogs: {
            greet: [
                'Why so serious? 买瓜。',
                '嘿嘿嘿……老板。',
                '我来给你讲个笑话。'
            ],
            choose: [
                '黑美人，黑暗的颜色。',
                '8424，混乱的代号。',
                '就这个，像我的笑容。'
            ],
            confirm: [
                '称吧，精确到克。',
                '我看着呢。',
                '称。'
            ],
            foundRaw: [
                '嘿嘿……生瓜也是一种艺术。',
                '我喜欢混乱。',
                '不愉快，但有趣。'
            ],
            foundMagnet: [
                '你骗不了我！',
                '你低估了小丑！',
                '你的把戏太低级了！'
            ],
            satisfied: [
                'Good joke. 不错。',
                '这瓜让我微笑。',
                '你通过了小丑的测试。'
            ],
            leave: ['Why so serious? 再见。', '嘿嘿嘿……', '笑一个再见。']
        }
    },

    // 0元购：拼多多
    lingyuan: {
        id: 'lingyuan',
        name: '0元购',
        title: '白嫖大师',
        imageUrl: 'images/customers/lingyuan.jpg',
        avatarUrl: 'images/customers/lingyuan_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #E91E63 0%, #F06292 50%, #F48FB1 100%)',
        svgAvatar: 'sly',
        description: '砍一刀0元带走',
        memeSource: '拼多多·砍一刀0元购',
        memeExplain: '源自拼多多"砍一刀免费拿"等0元购营销活动，邀请好友助力砍价、天天领现金等套路让用户深恶痛绝。"你已经被好友邀请加入砍价大队""就差0.01%了"等话术成为网络经典吐槽。相关表情包和段子也广泛流传于各大平台。',
        suspicion: 0.8,
        difficulty: 'hard',
        mood: 'sly',
        priceSensitivity: 0.95,
        preferredTypes: ['seedless', 'qilin'],
        dialogs: {
            greet: [
                '老板，我0元购个瓜。',
                '帮我砍一刀，免费拿！',
                '再砍一刀就免费了！'
            ],
            choose: [
                '无子的！0元！',
                '麒麟瓜！免费！',
                '就这个！砍一刀！'
            ],
            confirm: [
                '就差0.01%了！',
                '免费！就差最后一刀！',
                '确认！0元！'
            ],
            foundRaw: [
                '生瓜也是免费的！',
                '0元不亏！',
                '免费就是好！'
            ],
            foundMagnet: [
                '骗子！我要举报！',
                '砍你一刀！',
                '你骗我！差评！'
            ],
            satisfied: [
                '好瓜！下次还0元！',
                '免费就是香！',
                '继续砍！'
            ],
            leave: ['0元走了！', '继续砍！', '邀请好友！']
        }
    },

    // 马保国
    mabaoguo: {
        id: 'mabaoguo',
        name: '马保国',
        title: '混元形意太极',
        imageUrl: 'images/customers/mabaoguo.jpg',
        avatarUrl: 'images/customers/mabaoguo_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #5D4037 0%, #6D4C41 50%, #795548 100%)',
        svgAvatar: 'old',
        description: '闪电五连鞭掌门',
        memeSource: '浑元形意太极拳掌门·马保国',
        memeExplain: '马保国是"浑元形意太极拳"掌门人，2020年5月在比武中被30秒KO后接受采访，控诉"年轻人不讲武德""耗子尾汁"（好自为之的谐音），采访视频在B站爆红。"闪电五连鞭""接化发""传统功夫讲究点到为止"等也成为B站鬼畜经典素材，相关二创持续至今。',
        suspicion: 0.5,
        difficulty: 'medium',
        mood: 'neutral',
        priceSensitivity: 0.6,
        preferredTypes: ['normal', 'qilin'],
        dialogs: {
            greet: [
                '年轻人，我劝你耗子尾汁。',
                '老板，传统功夫讲究点到为止。',
                '我是混元形意太极掌门。'
            ],
            choose: [
                '本地瓜，接化发！',
                '麒麟瓜，接！',
                '就这个，化！'
            ],
            confirm: [
                '称吧，闪电五连鞭！',
                '点到为止。',
                '确认。'
            ],
            foundRaw: [
                '这瓜不讲武德！',
                '年轻人，耗子尾汁！',
                '生瓜？我要发功了！'
            ],
            foundMagnet: [
                '你这秤不讲武德！',
                '年轻人！耗子尾汁！',
                '骗我？我要发功！'
            ],
            satisfied: [
                '好瓜！传统功夫！',
                '讲究！',
                '点到为止。'
            ],
            leave: ['耗子尾汁！', '告辞！', '点到为止！']
        }
    },

    // KFC老爷爷
    kfc: {
        id: 'kfc',
        name: 'KFC老爷爷',
        title: '桑德斯上校',
        imageUrl: 'images/customers/kfc.jpg',
        avatarUrl: 'images/customers/kfc_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #B71C1C 0%, #C62828 50%, #D32F2F 100%)',
        svgAvatar: 'old',
        description: '疯狂星期四V我50',
        memeSource: '肯德基·疯狂星期四文学',
        memeExplain: '肯德基创始人哈兰·桑德斯的形象因"疯狂星期四"营销活动在国内爆火。每到周四，网友就会编造各种离谱故事，最后神转折"今天疯狂星期四，V我50"。该梗在2022年起持续刷屏各大平台，相关文学创作成为独特的网络文化现象。',
        suspicion: 0.4,
        difficulty: 'medium',
        mood: 'sly',
        priceSensitivity: 0.7,
        preferredTypes: ['seedless', 'qilin', '8424'],
        dialogs: {
            greet: [
                '疯狂星期四，V我50买个瓜。',
                '今天疯狂星期四！',
                '老板，来个瓜，V我50送你。'
            ],
            choose: [
                '无子的！星期四特惠！',
                '麒麟瓜！疯狂价！',
                '8424！今天特价！'
            ],
            confirm: [
                '确认！疯狂星期四！',
                'OK！',
                '就这个！'
            ],
            foundRaw: [
                '生瓜？我不卖生瓜。',
                '嗐。',
                '不愉快。'
            ],
            foundMagnet: [
                'V我50我举报你。',
                '骗我？疯狂骗子！',
                '不讲武德！'
            ],
            satisfied: [
                '好瓜！疯狂星期四认证！',
                'V我50下次还来！',
                '不错！'
            ],
            leave: ['疯狂星期四！V我50！', '再见！', '下次见！']
        }
    },

    // 黑人抬棺
    heiren: {
        id: 'heiren',
        name: '黑人抬棺',
        title: '加纳舞团',
        imageUrl: 'images/customers/heiren.jpg',
        avatarUrl: 'images/customers/heiren_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #212121 0%, #424242 50%, #616161 100%)',
        svgAvatar: 'cool',
        description: '专业团队，喜庆葬礼',
        memeSource: '加纳·抬棺舞',
        memeExplain: '源自加纳的传统抬棺舞，一群黑人小哥扛着棺材跳舞的视频在2020年因新冠疫情在全球爆火。视频中葬礼的氛围被欢快的舞蹈和电子音乐颠覆，被网友制作成各种"送别"表情包。B站也有大量二次创作，"黑人抬棺"成为"欢送"系列表情包的代名词。',
        suspicion: 0.25,
        difficulty: 'easy',
        mood: 'happy',
        priceSensitivity: 0.4,
        preferredTypes: ['black', 'normal'],
        dialogs: {
            greet: [
                '专业团队来买瓜！',
                '老板，要不要来一段？',
                '今天要送一个走！'
            ],
            choose: [
                '黑美人！颜色对！',
                '本地瓜！走起！',
                '随便！抬着走！'
            ],
            confirm: [
                'OK！抬起来！',
                '走起！',
                '确认！'
            ],
            foundRaw: [
                '生瓜？抬走！',
                '没事！',
                '喜事变丧事！'
            ],
            foundMagnet: [
                '这秤？抬走！',
                '不对劲！',
                '你小子！'
            ],
            satisfied: [
                '好瓜！专业认证！',
                '好！抬走！',
                '不错！'
            ],
            leave: ['专业团队撤退！', '抬着走了！', '下一个！']
        }
    },

    // 阿米诺斯
    amino: {
        id: 'amino',
        name: '阿米诺斯',
        title: '意大利老头',
        imageUrl: 'images/customers/amino.jpg',
        avatarUrl: 'images/customers/amino_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #FFA000 0%, #FFB300 50%, #FFC107 100%)',
        svgAvatar: 'angry',
        description: 'a mino，意大利语脏话',
        memeSource: '老头环·意大利玩家',
        memeExplain: '"A mino"是意大利语脏话（约等于"去你的"），源自《艾尔登法环》游戏中一位意大利玩家录制的愤怒reaction视频。他在游戏失败后用意大利语骂街，"a mino"成为其中传播最广的片段，被B站UP主翻译并二次创作，成为经典弹幕和表情包梗。',
        suspicion: 0.6,
        difficulty: 'medium',
        mood: 'angry',
        priceSensitivity: 0.7,
        preferredTypes: ['8424', 'qilin'],
        dialogs: {
            greet: [
                'A mino！老板！',
                'A mino！这瓜怎么卖？',
                '来买瓜！A mino！'
            ],
            choose: [
                'A mino！8424！',
                'A mino！麒麟！',
                'A mino！就这个！'
            ],
            confirm: [
                'A mino！称！',
                'A mino！',
                '确认！A mino！'
            ],
            foundRaw: [
                'A mino！生瓜！',
                'A mino！',
                '气死我！A mino！'
            ],
            foundMagnet: [
                'A mino！骗子！',
                'A mino！差评！',
                '气死！A mino！'
            ],
            satisfied: [
                'A mino！好瓜！',
                'A mino！',
                'OK！A mino！'
            ],
            leave: ['A mino！走了！', 'A mino！', '再见！']
        }
    },

    // 小鸟伏特加（刀哥部分前面已有daoge）
    xiaoniao: {
        id: 'xiaoniao',
        name: '小鸟伏特加',
        title: '黑山硬汉',
        imageUrl: 'images/customers/xiaoniao.jpg',
        avatarUrl: 'images/customers/xiaoniao_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #3E2723 0%, #4E342E 50%, #5D4037 100%)',
        svgAvatar: 'cool',
        description: '来这么高zbc！',
        memeSource: '抖音·俄罗斯网红',
        memeExplain: '源自抖音上一位模仿俄罗斯人喝酒的网红，他经常乱编各种俄罗斯酒名（伏特加、威士忌、香槟等），并配上夸张的喝酒姿势。其中"小鸟伏特加zbc""来这么高"等语句因无厘头和魔性表情在抖音和B站走红，相关表情包广为流传。',
        suspicion: 0.35,
        difficulty: 'easy',
        mood: 'happy',
        priceSensitivity: 0.5,
        preferredTypes: ['black', 'normal'],
        dialogs: {
            greet: [
                '来这么高！老板！',
                '小鸟伏特加！买瓜！',
                'zbc！来买瓜！'
            ],
            choose: [
                '黑美人！来这么高！',
                '本地瓜！zbc！',
                '就这个！来这么高！'
            ],
            confirm: [
                'OK！来这么高！',
                'zbc！确认！',
                '来！'
            ],
            foundRaw: [
                '生瓜？来这么高！',
                'zbc！',
                '没事！来这么高！'
            ],
            foundMagnet: [
                '这秤？zbc！',
                '不对劲！来这么高！',
                '你小子！'
            ],
            satisfied: [
                '好瓜！来这么高！',
                'zbc！',
                '不错！'
            ],
            leave: ['来这么高！走了！', 'zbc！', '再见！']
        }
    },

    // 香蕉君
    xiangjiao: {
        id: 'xiangjiao',
        name: '香蕉君',
        title: '魔性舞者',
        imageUrl: 'images/customers/xiangjiao.jpg',
        avatarUrl: 'images/customers/xiangjiao_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #FFEB3B 0%, #FBC02D 50%, #F9A825 100%)',
        svgAvatar: 'happy',
        description: '魔性舞蹈，表情包之王',
        memeSource: '巴西·Ricardo Milos',
        memeExplain: '香蕉君本名Ricardo Milos，巴西裔。因一支魔性的扭胯舞蹈视频在全球走红，国内B站鬼畜区大量使用其素材进行二次创作。"🍌"emoji与他的形象紧密绑定，相关表情包在各大平台广泛流传，甚至有"漫展请香蕉君结果请到假的"等经典梗。',
        suspicion: 0.2,
        difficulty: 'easy',
        mood: 'happy',
        priceSensitivity: 0.3,
        preferredTypes: ['normal', 'seedless'],
        dialogs: {
            greet: [
                '🍌！老板来买瓜！',
                '香蕉君来啦！',
                'Hey hey！来买瓜！'
            ],
            choose: [
                '随便！香蕉君不挑！',
                '本地瓜！OK！',
                '无子的！来一个！'
            ],
            confirm: [
                '🍌！确认！',
                'OK！',
                '耶！'
            ],
            foundRaw: [
                '🍌！没事！',
                '生瓜也甜！',
                'OK！'
            ],
            foundMagnet: [
                '诶？',
                '不太对劲？',
                '🍌？'
            ],
            satisfied: [
                '🍌！好瓜！',
                'Nice！',
                'OK！下次见！'
            ],
            leave: ['🍌！再见！', 'Bye！', '下次还来！']
        }
    },

    // Van：拯救大兵瑞恩
    vanr: {
        id: 'vanr',
        name: 'Van',
        title: '子弹打不穿的男人',
        imageUrl: 'images/customers/vanr.jpg',
        avatarUrl: 'images/customers/vanr_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 50%, #388E3C 100%)',
        svgAvatar: 'cool',
        description: '这子弹怎么穿不透我？',
        memeSource: '电影《拯救大兵瑞恩》',
        memeExplain: '出自斯皮尔伯格执导的经典战争电影《拯救大兵瑞恩》。片中Van（万斯）上士被德军近距离射中数枪却因打火机挡住子弹而幸存的桥段，因戏剧性的巧合被B站UP主做成鬼畜视频和表情包。Van因此成为"穿甲弹打不穿的男人"，相关二创广为流传。',
        suspicion: 0.4,
        difficulty: 'medium',
        mood: 'cool',
        priceSensitivity: 0.5,
        preferredTypes: ['seedless', 'qilin'],
        dialogs: {
            greet: [
                '老板，子弹打不穿我。',
                'Van来了！',
                '这瓜摊，安全。'
            ],
            choose: [
                '无子的，防弹。',
                '麒麟瓜，配得上我。',
                '就这个。'
            ],
            confirm: [
                '称吧。',
                'OK。',
                '确认。'
            ],
            foundRaw: [
                '生瓜？穿不透。',
                '没事。',
                '无所谓。'
            ],
            foundMagnet: [
                '你的把戏穿不透我。',
                '我中过子弹，这不算什么。',
                '小心点。'
            ],
            satisfied: [
                'Good.',
                '不错。',
                'OK。'
            ],
            leave: ['再见。', '走了。', '下次见。']
        }
    },

    // 野兽先辈
    yeshou: {
        id: 'yeshou',
        name: '野兽先辈',
        title: '四十八小时',
        imageUrl: 'images/customers/yeshou.jpg',
        avatarUrl: 'images/customers/yeshou_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #37474F 0%, #455A64 50%, #546E7A 100%)',
        svgAvatar: 'cool',
        description: '四十八小时真男人',
        memeSource: '日本电影《真夏の夜の银梦》',
        memeExplain: '出自日本电影《真夏の夜の银梦》（银梦），野兽先辈（田所浩二）是其中一位"演技很好"的演员。该电影因大量荒诞且具有冲击性的内容在B站鬼畜区广泛传播，"野兽先辈""四十八小时""两个戒指"等成为经典梗，被大量二创和再演绎。',
        suspicion: 0.55,
        difficulty: 'hard',
        mood: 'cool',
        priceSensitivity: 0.4,
        preferredTypes: ['8424', 'black'],
        dialogs: {
            greet: [
                '四十八小时！买瓜！',
                '野兽先辈来了！',
                '老板。'
            ],
            choose: [
                '8424！',
                '黑美人！',
                '就这个。'
            ],
            confirm: [
                '称。',
                'OK。',
                '确认。'
            ],
            foundRaw: [
                '生瓜？',
                '无所谓。',
                '行。'
            ],
            foundMagnet: [
                '你不对劲。',
                '我中过更多。',
                '小心。'
            ],
            satisfied: [
                '好。',
                '不错。',
                'OK。'
            ],
            leave: ['走了。', '再见。', '下次见。']
        }
    },

    // 大力王
    daliwang: {
        id: 'daliwang',
        name: '大力王',
        title: '提莫菊花',
        imageUrl: 'images/customers/daliwang.jpg',
        avatarUrl: 'images/customers/daliwang_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #FF6F00 0%, #FF8F00 50%, #FFA000 100%)',
        svgAvatar: 'happy',
        description: '你好这里是RockyWu',
        memeSource: '健美圈·RockyWu',
        memeExplain: '大力王本名RockyWu（吴龙），早期健美圈视频因夸张的肌肉和魔性的表情在B站走红。其视频中"你好这里是RockyWu健美圈""菊花盛开"等独特用语被网友大量传播和二次创作。其表情包在B站拥有极高的人气，是经典的"难绷"系列表情。',
        suspicion: 0.25,
        difficulty: 'easy',
        mood: 'happy',
        priceSensitivity: 0.4,
        preferredTypes: ['black', 'normal'],
        dialogs: {
            greet: [
                '你好这里是RockyWu健美圈！',
                '老板！大力王来买瓜！',
                '嗬！来一个！'
            ],
            choose: [
                '黑美人！给力！',
                '本地瓜！',
                '就这个！'
            ],
            confirm: [
                'OK！称！',
                '嗬！',
                '确认！'
            ],
            foundRaw: [
                '生瓜？无所谓！',
                '嗬！',
                '大力王什么都吃！'
            ],
            foundMagnet: [
                '诶？',
                '不对劲？',
                '嗬？'
            ],
            satisfied: [
                '好瓜！',
                '给力！',
                '嗬！'
            ],
            leave: ['走了！', '下次见！', '大力王撤退！']
        }
    },

    // 摇摆羊
    yaobai: {
        id: 'yaobai',
        name: '摇摆羊',
        title: '怎么这么拉了',
        imageUrl: 'images/customers/yaobai.jpg',
        avatarUrl: 'images/customers/yaobai_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #F8BBD0 0%, #F48FB1 50%, #EC407A 100%)',
        svgAvatar: 'cool',
        description: '哟哟哟这不是摇摆羊吗',
        memeSource: '抖音·搞笑视频',
        memeExplain: '源自抖音上一段搞笑视频：一位女生对着一位准备跳舞的小伙子阴阳怪气地说"呦呦呦，这不是摇摆羊吗，怎么几天不见这么拉了"，小伙子回怼"滚"。该句式因魔性的语气和搞笑的互动被网友大量模仿和二次创作，成为阴阳怪气的经典模板。',
        suspicion: 0.4,
        difficulty: 'medium',
        mood: 'cool',
        priceSensitivity: 0.5,
        preferredTypes: ['normal', 'seedless', 'qilin'],
        dialogs: {
            greet: [
                '哟哟哟，这不是老板吗？怎么几天不见这么拉了。',
                '嗬！摇摆羊来买瓜啦！',
                '滚……开玩笑的，老板来买个瓜。'
            ],
            choose: [
                '随便来个，别这么拉。',
                '本地瓜，跟上节奏！',
                '无子西瓜，摇摆起来！'
            ],
            confirm: [
                '就这个，摇摆！',
                'OK！',
                '确认！'
            ],
            foundRaw: [
                '生瓜？滚！',
                '怎么这么拉了？',
                '你这瓜不太行啊。'
            ],
            foundMagnet: [
                '这秤？哟哟哟，这么拉。',
                '不对劲！',
                '老板你做手脚？'
            ],
            satisfied: [
                '好瓜！摇摆认证！',
                '不错嘛，没这么拉。',
                '行，下次还来。'
            ],
            leave: ['摇摆走了！', '回见！', '下次别这么拉了！']
        }
    },

    // 冬泳怪鸽
    dongyong: {
        id: 'dongyong',
        name: '冬泳怪鸽',
        title: '奥利给',
        imageUrl: 'images/customers/dongyong.jpg',
        avatarUrl: 'images/customers/dongyong_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #00ACC1 0%, #00BCD4 50%, #26C6DA 100%)',
        svgAvatar: 'happy',
        description: '我们遇到什么困难也不要怕',
        memeSource: '快手·冬泳怪鸽',
        memeExplain: '出自快手主播"冬泳怪鸽"（朝阳大爷），他经常在视频开头大喊"我们遇到什么困难也不要怕，微笑着面对它！加油！奥利给！"，结尾则虔诚地说"感谢大自然赐予我的一切"。该段视频因其激昂的语气和强烈的反差感在B站爆红，"奥利给"成为经典正能量梗。',
        suspicion: 0.3,
        difficulty: 'easy',
        mood: 'happy',
        priceSensitivity: 0.4,
        preferredTypes: ['black', 'normal'],
        dialogs: {
            greet: [
                '我们遇到什么困难也不要怕！老板！',
                '加油！奥利给！买瓜！',
                '感谢大自然赐予我……一个瓜！'
            ],
            choose: [
                '黑美人！奥利给！',
                '本地瓜！加油！',
                '就这个！微笑着面对它！'
            ],
            confirm: [
                '确认！奥利给！',
                '好！加油！',
                'OK！'
            ],
            foundRaw: [
                '生瓜？奥利给！也能吃！',
                '没事！加油！',
                '微笑着面对它！'
            ],
            foundMagnet: [
                '这秤？加油！',
                '奥利给！',
                '老板要微笑面对！'
            ],
            satisfied: [
                '好瓜！感谢大自然！',
                '奥利给！',
                '加油！下次还来！'
            ],
            leave: ['奥利给！走了！', '感谢大自然！', '加油！回见！']
        }
    },

    // HIM
    him: {
        id: 'him',
        name: 'HIM',
        title: '凋零之主',
        imageUrl: 'images/customers/him.jpg',
        avatarUrl: 'images/customers/him_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #000000 0%, #212121 50%, #424242 100%)',
        svgAvatar: 'angry',
        description: '我的世界恐怖神话',
        memeSource: '《我的世界》Minecraft·HIM传说',
        memeExplain: 'HIM（Herobrine In Minecraft）是《我的世界》中流传最广的都市传说之一。玩家声称在游戏中遇到了一个有白色发光眼睛、酷似Steve的角色。Him因各种恐怖故事和同人动画在B站广为传播，成为MC文化中的经典恐怖形象，相关二创和解读视频非常多。',
        suspicion: 0.85,
        difficulty: 'hard',
        mood: 'angry',
        priceSensitivity: 0.3,
        preferredTypes: ['black', '8424'],
        dialogs: {
            greet: [
                '……',
                '我是Him。',
                '白色的眼睛……'
            ],
            choose: [
                '黑美人。',
                '8424。',
                '……就这个。'
            ],
            confirm: [
                '确认。',
                '……',
                'OK。'
            ],
            foundRaw: [
                '……生瓜。',
                '不满意。',
                '……'
            ],
            foundMagnet: [
                '你骗不了Him。',
                '……你的把戏我看穿了。',
                '白色的眼睛注视着你。'
            ],
            satisfied: [
                '……好。',
                '我不会再来了。',
                '……'
            ],
            leave: ['……再见。', '我走了。', '……']
        }
    },

    // 蓝蓝路
    lanlanlu: {
        id: 'lanlanlu',
        name: '蓝蓝路',
        title: '麦当劳叔叔',
        imageUrl: 'images/customers/lanlanlu.jpg',
        avatarUrl: 'images/customers/lanlanlu_a.jpg',
        fallbackColor: 'linear-gradient(135deg, #FFEB3B 0%, #FFC107 50%, #FF9800 100%)',
        svgAvatar: 'sly',
        description: 'らんらんるー',
        memeSource: '日本麦当劳广告·麦当劳叔叔',
        memeExplain: '源自麦当劳在日本播出的"麦当劳叔叔的小秘密"系列广告，麦当劳叔叔在广告中做着奇怪的手势说着"らんらんるー"（蓝蓝路）。该广告被B站UP主大量恶搞和二次创作，加入"米田共""六回捡"等鬼畜台词，成为鬼畜全明星成员之一，相关视频播放量极高。',
        suspicion: 0.5,
        difficulty: 'medium',
        mood: 'sly',
        priceSensitivity: 0.5,
        preferredTypes: ['seedless', 'qilin'],
        dialogs: {
            greet: [
                '蓝蓝路~买瓜啦！',
                'らんらんるー！老板！',
                '麦当劳叔叔来买瓜！'
            ],
            choose: [
                '无子的！蓝蓝路！',
                '麒麟瓜！らんらんるー！',
                '就这个！'
            ],
            confirm: [
                '确认！蓝蓝路！',
                'OK！',
                'らんらんるー！'
            ],
            foundRaw: [
                '米田共！生瓜！',
                '蓝蓝路！不行！',
                '六回捡！'
            ],
            foundMagnet: [
                '这秤？六回捡！',
                '不对劲！',
                '蓝蓝路！'
            ],
            satisfied: [
                '好瓜！蓝蓝路！',
                'らんらんるー！',
                'OK！'
            ],
            leave: ['蓝蓝路！再见！', 'らんらんるー！', '下次见！']
        }
    }
};

const DIFFICULTY_LABELS = {
    easy: '简单',
    medium: '普通',
    hard: '困难',
    boss: 'BOSS'
};

// ===== 华强专属剧情流程 =====
const HUAQIANG_DIALOG_FLOW = [
    {
        id: 'askPrice',
        speaker: '刘华强',
        text: '这瓜多少钱一斤？',
        options: [{ text: '两块钱一斤。', next: 1 }]
    },
    {
        id: 'complain',
        speaker: '刘华强',
        text: '你这瓜皮子是金子做的，还是瓜粒子是金子做的？',
        options: [{ text: '你瞧这现在哪有瓜呀？这都是大棚的瓜，你嫌贵我还嫌贵呢。', next: 2 }]
    },
    {
        id: 'askPick',
        speaker: '刘华强',
        text: '行，挑一个。',
        options: [{ text: '这个怎么样？', next: 3, action: 'showChoice' }]
    },
    {
        id: 'choice',
        speaker: '旁白',
        text: '华强站在摊前，墨镜后面的眼睛直直盯着你。这个瓜，你可得想好了再给。',
        options: [
            { text: '老老实实挑个熟瓜', next: 11, action: 'honest' },
            { text: '暗地换颗生瓜蛋子', next: 4, action: 'cheat' }
        ]
    },
    // 作弊分支
    {
        id: 'cheatAskRipe',
        speaker: '刘华强',
        text: '这瓜保熟吗？',
        options: [{ text: '我开水果摊的，能卖你生瓜蛋子？', next: 5 }]
    },
    {
        id: 'cheatAskAgain',
        speaker: '刘华强',
        text: '我问你这瓜保熟吗？',
        options: [{ text: '你是故意找茬是不是？你要不要吧！', next: 6 }]
    },
    {
        id: 'cheatAskWhatIf',
        speaker: '刘华强',
        text: '这瓜要是熟的我肯定要啊，那它要是不熟怎么办？',
        options: [{ text: '要是不熟，我自己吃了它，满意了吧？', next: 7 }]
    },
    {
        id: 'cheatWeigh',
        speaker: '旁白',
        text: '华强把瓜放到秤上，墨镜后面看不出表情。你手心里全是汗。',
        options: [
            { text: '正常称重', next: 8, action: 'normalWeigh' },
            { text: '偷偷垫吸铁石', next: 9, action: 'useMagnet' }
        ]
    },
    {
        id: 'revealCheat',
        speaker: '刘华强',
        text: '（一刀劈开）这瓜生的，你说的不熟自己吞进去。',
        options: [],
        action: 'revealCheat'
    },
    {
        id: 'revealMagnet',
        speaker: '刘华强',
        text: '吸铁石？！你这秤也不准啊。',
        options: [],
        action: 'revealMagnet'
    },
    {
        id: 'smash',
        speaker: '刘华强',
        text: '你这摊儿是不想开了吧！',
        options: [],
        action: 'smash'
    },
    // 老实分支
    {
        id: 'honestStart',
        speaker: '旁白',
        text: '你挑了个熟透的瓜递给华强。他拿在手里掂了掂，没说话。',
        options: [{ text: '您看，这瓜保熟。', next: 12, action: 'honestWeigh' }]
    },
    {
        id: 'honestWeigh',
        speaker: '刘华强',
        text: '嗯，这瓜还行。多少钱一斤？',
        options: [{ text: '两块一斤，这就给您称。', next: 13, action: 'finishHonest' }]
    },
    {
        id: 'honestLeave',
        speaker: '刘华强',
        text: '行，给你钱。',
        options: [],
        action: 'honestLeave'
    }
];

// ===== 城管配置 =====
const CHENGUAN = {
    id: 'chengguan',
    name: '城管',
    title: '执法',
    imageUrl: 'images/chengguan/chengguan.jpg',
    avatarUrl: 'images/chengguan/chengguan_a.jpg',
    fallbackColor: 'linear-gradient(135deg, #1A237E 0%, #283593 50%, #3949AB 100%)',
    description: '穿深蓝制服的城管队员，负责市场秩序',
    dialogs: {
        warning: [
            '你这摊位，证照不全吧？',
            '这儿不让摆摊，赶紧收了。',
            '有人举报你这秤有问题，跟我走一趟。'
        ],
        fine: [
            '罚款，交了吧。',
            '没收违法所得，接受处理。',
            '不服？那就多罚点。'
        ],
        leave: [
            '下次再让我看见，直接没收。',
            '记住今天，别让我再来。',
            '规矩点，别给我找麻烦。'
        ]
    }
};

// ===== 游戏配置 =====
const GAME_CONFIG = {
    initialMoney: 80,
    initialDay: 1,
    initialMagnet: 3,
    initialReputation: 30,
    maxCustomersPerDay: 5,
    huaqiangChance: 0.15,
    rawMelonChance: 0.25,
    restockPriceMultiplier: 0.9,
    targetMoneyPerDay: 150,
    reputationPenalty: 15,
    reputationReward: 2,
    patienceSeconds: 20,          // 顾客耐心秒数
    comboTimeout: 8,              // 连击超时秒数
    spoilageRate: 0.18           // 每日损耗率
};

// ===== 特殊事件类型 =====
const SPECIAL_EVENTS = {
    bargain: { id: 'bargain', name: '砍价', chance: 0.18, desc: '顾客要求便宜点' },
    bulk: { id: 'bulk', name: '大客户', chance: 0.08, desc: '一次要买两个瓜' },
    inspector: { id: 'inspector', name: '质检', chance: 0.05, desc: '市场监管人员' },
    hurry: { id: 'hurry', name: '赶时间', chance: 0.12, desc: '耐心值更低' }
};

// ===== 提示消息 =====
const MESSAGES = {
    notEnoughMoney: '手头钱不够，先卖点瓜再说。',
    notEnoughStock: '这种瓜没货了，换个品种吧。',
    businessStarted: '开张啦！第一位顾客马上到。',
    dayEnded: '今天收摊了，明天继续。',
    huaqiangComing: '刘华强来了，千万小心！',
    rawFound: '顾客发现是生瓜，钱没拿到。',
    cheatSuccess: '偷换成功，白赚一笔。',
    magnetUsed: '吸铁石吸住了！重量+30%，价格额外+15%。',
    reputationLost: '声望下降了。',
    reputationGained: '声望上升了。',
    gameOver: '游戏结束！这摊儿开不下去了。',
    success: '交易顺利完成！',
    perfectDay: '今天生意红火，额外奖励！',
    badDay: '今天被投诉了，声望受损。'
};

// ===== 每日目标 =====
const DAILY_GOALS = [
    { id: 'profit', name: '今日盈利', target: 40, unit: '¥' },
    { id: 'customers', name: '服务顾客', target: 5, unit: '人' },
    { id: 'reputation', name: '保持声望', target: 40, unit: '' }
];

// ===== 声望等级 =====
const REPUTATION_LEVELS = [
    { min: 0, name: '无名小卒', color: '#9E9E9E' },
    { min: 20, name: '初来乍到', color: '#81C784' },
    { min: 40, name: '小有名气', color: '#64B5F6' },
    { min: 60, name: '街坊口碑', color: '#FFB74D' },
    { min: 80, name: '瓜摊传奇', color: '#FFD54F' },
    { min: 95, name: '市场标杆', color: '#E57373' }
];

// ===== 天气类型 =====
const WEATHER_TYPES = {
    sunny: {
        name: '晴朗',
        icon: 'sun',
        description: '天气不错，顾客正常',
        multiplier: 1.0,
        customerFlowMod: 1.0,
        patienceMod: 1.0,
        priceSensitivityMod: 1.0,
        specialEventChance: 0,
        bgGroup: 'sunny',
        actorFilter: 'none',
        overlayClass: ''
    },
    cloudy: {
        name: '多云',
        icon: 'cloud',
        description: '顾客略从容',
        multiplier: 0.98,
        customerFlowMod: 1.0,
        patienceMod: 1.05,
        priceSensitivityMod: 0.95,
        specialEventChance: 0,
        bgGroup: 'cloudy',
        actorFilter: 'saturate(0.95) brightness(1.02)',
        overlayClass: ''
    },
    scorching: {
        name: '烈日',
        icon: 'scorching',
        description: '天热瓜好卖，耐心下降更快',
        multiplier: 1.15,
        customerFlowMod: 1.1,
        patienceMod: 0.75,
        priceSensitivityMod: 0.85,
        specialEventChance: 0.02,
        bgGroup: 'sunny',
        actorFilter: 'brightness(1.12) contrast(1.1) saturate(1.15)',
        overlayClass: 'heat'
    },
    overcast: {
        name: '阴天',
        icon: 'overcast',
        description: '顾客略少',
        multiplier: 0.92,
        customerFlowMod: 0.9,
        patienceMod: 1.0,
        priceSensitivityMod: 1.0,
        specialEventChance: 0,
        bgGroup: 'cloudy',
        actorFilter: 'saturate(0.85) brightness(0.95)',
        overlayClass: ''
    },
    lightRain: {
        name: '小雨',
        icon: 'lightRain',
        description: '出门人少，生意清淡',
        multiplier: 0.85,
        customerFlowMod: 0.75,
        patienceMod: 0.9,
        priceSensitivityMod: 0.9,
        specialEventChance: 0,
        bgGroup: 'rainy',
        actorFilter: 'saturate(0.8) brightness(0.92) contrast(1.05)',
        overlayClass: 'rain'
    },
    heavyRain: {
        name: '大雨',
        icon: 'heavyRain',
        description: '顾客匆匆，可接受涨价',
        multiplier: 1.0,
        customerFlowMod: 0.65,
        patienceMod: 0.75,
        priceSensitivityMod: 0.75,
        specialEventChance: 0.03,
        bgGroup: 'rainy',
        actorFilter: 'saturate(0.7) brightness(0.85) contrast(1.1)',
        overlayClass: 'heavy-rain'
    },
    thunderstorm: {
        name: '雷阵雨',
        icon: 'thunderstorm',
        description: '顾客急躁，特殊顾客概率上升',
        multiplier: 1.05,
        customerFlowMod: 0.7,
        patienceMod: 0.7,
        priceSensitivityMod: 0.9,
        specialEventChance: 0.08,
        bgGroup: 'rainy',
        actorFilter: 'contrast(1.2) brightness(0.8) saturate(0.75)',
        overlayClass: 'storm'
    },
    foggy: {
        name: '雾霾',
        icon: 'foggy',
        description: '不易判断顾客是否在观察',
        multiplier: 0.9,
        customerFlowMod: 0.85,
        patienceMod: 1.0,
        priceSensitivityMod: 0.7,
        specialEventChance: 0.04,
        bgGroup: 'foggy',
        actorFilter: 'grayscale(0.35) contrast(0.9) brightness(0.85) blur(0.3px)',
        overlayClass: 'fog'
    },
    sunset: {
        name: '黄昏',
        icon: 'sunset',
        description: '顾客更宽容',
        multiplier: 1.02,
        customerFlowMod: 1.0,
        patienceMod: 1.15,
        priceSensitivityMod: 0.85,
        specialEventChance: 0,
        bgGroup: 'sunset',
        actorFilter: 'sepia(0.35) saturate(1.1) brightness(0.9) hue-rotate(-10deg)',
        overlayClass: 'sunset'
    }
};

// ===== 时段 =====
const TIME_PERIODS = [
    { name: '早晨', color: '#FFE082' },
    { name: '上午', color: '#FFF59D' },
    { name: '中午', color: '#FFCC80' },
    { name: '下午', color: '#FFAB91' },
    { name: '傍晚', color: '#CE93D8' }
];

// ===== 升级项目 =====
const UPGRADES = {
    magnetStock: {
        id: 'magnetStock',
        name: '吸铁石渠道',
        description: '每级每日额外补充 1 个吸铁石（初始3个，使用吸铁石可重量+30%且价格+15%，需注意被发现风险）',
        baseCost: 120,
        maxLevel: 3,
        effect: (level) => level
    },
    customerFlow: {
        id: 'customerFlow',
        name: '扩音喇叭',
        description: '每天最多可接待顾客 +1/+2/+3 人',
        baseCost: 200,
        maxLevel: 3,
        effect: (level) => level
    },
    reputationBoost: {
        id: 'reputationBoost',
        name: '金字招牌',
        description: '每笔成功交易额外 +1/+2/+3 声望',
        baseCost: 150,
        maxLevel: 3,
        effect: (level) => level
    },
    earlyWarning: {
        id: 'earlyWarning',
        name: '街头眼线',
        description: '城管出现前预警时间延长 2/4/6 秒',
        baseCost: 180,
        maxLevel: 3,
        effect: (level) => level * 2
    },
    connections: {
        id: 'connections',
        name: '人情关系',
        description: '被城管罚款时减免 15%/30%/45%',
        baseCost: 220,
        maxLevel: 3,
        effect: (level) => level * 0.15
    },
    quickPack: {
        id: 'quickPack',
        name: '应急手速',
        description: '城管检查时的掩护反应时间延长 2/4/6 秒',
        baseCost: 200,
        maxLevel: 3,
        effect: (level) => level * 2
    },
    officialLicense: {
        id: 'officialLicense',
        name: '营业执照',
        description: '城管巡逻概率降低 4%/8%',
        baseCost: 300,
        maxLevel: 2,
        effect: (level) => level * 0.04
    },
    unlockQilin: {
        id: 'unlockQilin',
        name: '解锁麒麟瓜',
        description: '解锁麒麟瓜品种，皮薄肉厚甜度高',
        category: 'melons',
        type: 'unlock',
        melonId: 'qilin',
        baseCost: 120,
        maxLevel: 1,
        effect: () => 'qilin'
    },
    unlockTefeng: {
        id: 'unlockTefeng',
        name: '解锁特小凤',
        description: '解锁特小凤品种，黄瓤小西瓜特色品种',
        category: 'melons',
        type: 'unlock',
        melonId: 'tefeng',
        baseCost: 180,
        maxLevel: 1,
        effect: () => 'tefeng'
    },
    unlock8424: {
        id: 'unlock8424',
        name: '解锁 8424 西瓜',
        description: '解锁 8424 西瓜品种，精品瓜种又甜又沙',
        category: 'melons',
        type: 'unlock',
        melonId: '8424',
        baseCost: 280,
        maxLevel: 1,
        effect: () => '8424'
    },
    unlockSeedless: {
        id: 'unlockSeedless',
        name: '解锁无子西瓜',
        description: '解锁无子西瓜品种，吃着省事适合小孩',
        category: 'melons',
        type: 'unlock',
        melonId: 'seedless',
        baseCost: 380,
        maxLevel: 1,
        effect: () => 'seedless'
    },
    shelfExpansion: {
        id: 'shelfExpansion',
        name: '瓜架扩展',
        description: '扩展瓜架，增加 1/2/3/4 个瓜种槽位',
        category: 'melons',
        type: 'shelf',
        baseCost: 150,
        maxLevel: 4,
        effect: (level) => level
    }
};

// ===== 瓜架配置 =====
const MELON_SHELVES = {
    totalSlots: 6,
    slots: [
        { index: 0, unlocked: true, unlockCondition: null },
        { index: 1, unlocked: true, unlockCondition: null },
        { index: 2, unlocked: false, unlockCondition: { type: 'upgrade', upgradeId: 'shelfExpansion', level: 1 } },
        { index: 3, unlocked: false, unlockCondition: { type: 'upgrade', upgradeId: 'shelfExpansion', level: 2 } },
        { index: 4, unlocked: false, unlockCondition: { type: 'upgrade', upgradeId: 'shelfExpansion', level: 3 } },
        { index: 5, unlocked: false, unlockCondition: { type: 'upgrade', upgradeId: 'shelfExpansion', level: 4 } }
    ]
};

// ===== SVG 图标（纯矢量，无 emoji）=====
const ICONS = {
    money: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z"/></svg>`,
    reputation: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
    magnet: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 21h4.55c1.75 0 3.36-.74 4.5-2.04l6.91-7.93c.25-.29.4-.65.4-1.03 0-.83-.67-1.5-1.5-1.5-.38 0-.74.15-1.03.4l-4.28 4.28c-.41.41-1.04.53-1.57.29-.76-.34-1.37-.95-1.71-1.71-.24-.53-.12-1.16.29-1.57l4.28-4.28c.25-.29.4-.65.4-1.03 0-.83-.67-1.5-1.5-1.5-.38 0-.74.15-1.03.4L5.54 11.45C4.24 12.59 3.5 14.2 3.5 15.95V21h.5V16c0-1.45.6-2.79 1.59-3.78L13.69 4.7c.22-.22.52-.35.84-.35.65 0 1.18.53 1.18 1.18 0 .32-.13.62-.35.84l-4.28 4.28c-.82.82-1.04 2.05-.52 3.06.47 1.03 1.33 1.89 2.36 2.36 1.01.52 2.24.3 3.06-.52l4.28-4.28c.22-.22.52-.35.84-.35.65 0 1.18.53 1.18 1.18 0 .32-.13.62-.35.84l-6.91 7.93c-1.3 1.5-3.19 2.35-5.19 2.35H4v-1z"/></svg>`,
    day: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>`,
    start: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`,
    confirm: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
    restock: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7v-7zm4-3h2v10h-2V7zm4 6h2v4h-2v-4z"/></svg>`,
    endDay: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/></svg>`,
    customers: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`,
    warning: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
    restart: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg>`,
    inventory: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>`,
    upgrade: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>`,
    medal: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>`,
    honest: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`,
    cheat: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
    cross: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
    person: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`,
    scale: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.5 3.5L18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2 4.5 3.5 3 2v20c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V2l-1.5 1.5zM19 20H5V9h14v11z"/></svg>`,
    trendUp: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3 6.29L22 12V6z"/></svg>`,
    trendDown: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 18l2.29-2.29-4.88-4.88-4 4L2 7.41 3.41 6l6 6 4-4 6.3 6.29L22 12v6z"/></svg>`,
    watermelon: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" fill="#2E7D32"/><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#1B5E20"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm13-5.71l-1.79-1.8-1.41 1.41 1.79 1.79 1.41-1.4zM12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm10 4.5v2h3v-2h-3zm-2.24 5.76l1.79 1.8 1.41-1.41-1.79-1.79-1.41 1.4zM12 18c-3.31 0-6 2.69-6 6h12c0-3.31-2.69-6-6-6zm-5.76-2.24l-1.79 1.8 1.41 1.41 1.79-1.79-1.41-1.42z"/></svg>`,
    fire: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z"/></svg>`,
    cloud: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>`,
    rain: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 10c-.8 0-1.52.35-2.02.88l-1.28-1.28C16.14 8.55 16.63 8 17.25 8c.97 0 1.75.78 1.75 1.75 0 .28-.07.54-.18.78l1.46 1.46c.39-.58.62-1.27.62-2 0-2.07-1.68-3.75-3.75-3.75-1.42 0-2.65.79-3.29 1.96l-1.55-1.55C13.76 6.2 15.28 5.5 17 5.5c3.03 0 5.5 2.47 5.5 5.5 0 1.25-.42 2.4-1.13 3.33L19 13.5V10zM5 10c.8 0 1.52.35 2.02.88l1.28-1.28C7.86 8.55 7.37 8 6.75 8 5.78 8 5 8.78 5 9.75c0 .28.07.54.18.78l-1.46 1.46C3.33 12.41 3.1 11.72 3.1 11c0-2.07 1.68-3.75 3.75-3.75 1.42 0 2.65.79 3.29 1.96l1.55-1.55C10.24 6.2 8.72 5.5 7 5.5 3.97 5.5 1.5 7.97 1.5 11c0 1.25.42 2.4 1.13 3.33L5 13.5V10zm7 3.5c-.83 0-1.5.67-1.5 1.5v4c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-4c0-.83-.67-1.5-1.5-1.5zm-4 2c-.83 0-1.5.67-1.5 1.5v3c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-3c0-.83-.67-1.5-1.5-1.5zm8 0c-.83 0-1.5.67-1.5 1.5v3c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-3c0-.83-.67-1.5-1.5-1.5z"/></svg>`,
    goal: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>`,
    sad: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0-1.5-.67-1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>`,
    happy: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>`,
    neutral: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 11.75c-.69 0-1.25.56-1.25 1.25s.56 1.25 1.25 1.25 1.25-.56 1.25-1.25-.56-1.25-1.25-1.25zm6 0c-.69 0-1.25.56-1.25 1.25s.56 1.25 1.25 1.25 1.25-.56 1.25-1.25-.56-1.25-1.25-1.25zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>`,
    melon: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="13" r="9" fill="#388E3C"/><path d="M12 4c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10S17.52 4 12 4zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#1B5E20"/></svg>`,
    watermelonSlice: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#2E7D32"/><path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 9c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z" fill="#EF5350"/></svg>`,
    scorching: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.42 3.58 8 8 8s8-3.58 8-8c0-3.32-2.67-7.25-8-11.8zm0 18c-3.31 0-6-2.69-6-6 0-2.5 1.71-5.39 6-9.06 4.29 3.67 6 6.56 6 9.06 0 3.31-2.69 6-6 6z"/><circle cx="12" cy="12" r="4" fill="#FF5722"/></svg>`,
    overcast: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>`,
    lightRain: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/><path d="M8 19l-1 3m5-3l-1 3m5-3l-1 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    heavyRain: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/><path d="M7 18l-1 3m4-3l-1 3m4-3l-1 3m4-3l-1 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    thunderstorm: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/><path d="M13 15l-4 6h3l-1 5 6-8h-3l3-3h-4z" fill="#FFEB3B"/></svg>`,
    foggy: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 16h20v2H2zm0-4h20v2H2zm0-4h16v2H2z" opacity="0.7"/><path d="M4 8h14v2H4zm2-4h10v2H6z" opacity="0.4"/></svg>`,
    sunset: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 7c-3.86 0-7 3.13-7 7h14c0-3.87-3.14-7-7-7z"/><path d="M3 18h18v2H3zm2 4h14v2H5z"/><circle cx="18" cy="6" r="1.5" fill="#FF9800"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84a.484.484 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.488.488 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.63-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.27.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>`,
    back: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8V4h12v12zM10 9h8v2h-8zm0 3h4v2h-4zm0-6h8v2h-8z"/></svg>`
};

// ===== SVG 角色头像兜底（更真实的人脸风格）=====
const SVG_AVATARS = {
    huaqiang: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#263238"/>
        <path d="M20 160 L20 110 Q20 95 35 95 L85 95 Q100 95 100 110 L100 160 Z" fill="#1A1A1A"/>
        <circle cx="60" cy="62" r="35" fill="#E6A688"/>
        <g clip-path="url(#face)">
            <path d="M26 62 Q26 22 60 22 Q94 22 94 62 L94 70 Q94 88 60 88 Q26 88 26 70 Z" fill="#212121"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M42 52 Q48 48 54 52" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M66 52 Q72 48 78 52" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <rect x="38" y="56" width="44" height="14" rx="3" fill="#111" opacity="0.85"/>
            <line x1="60" y1="56" x2="60" y2="70" stroke="#000" stroke-width="1.5"/>
            <rect x="42" y="60" width="14" height="8" rx="1" fill="rgba(255,255,255,0.2)"/>
            <rect x="64" y="60" width="14" height="8" rx="1" fill="rgba(255,255,255,0.2)"/>
            <path d="M52 78 Q60 82 68 78" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
        </g>
    </svg>`,
    tough: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face2"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#37474F"/>
        <path d="M18 160 L18 112 Q18 98 32 98 L88 98 Q102 98 102 112 L102 160 Z" fill="#263238"/>
        <circle cx="60" cy="62" r="35" fill="#D7CCC8"/>
        <g clip-path="url(#face2)">
            <path d="M24 62 Q24 20 60 20 Q96 20 96 62 L96 70 Q96 90 60 90 Q24 90 24 70 Z" fill="#212121"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M40 50 Q48 46 56 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M64 50 Q72 46 80 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M52 76 Q60 80 68 76" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
            <path d="M34 40 L26 32 M86 40 L94 32" stroke="#212121" stroke-width="4" stroke-linecap="round"/>
        </g>
    </svg>`,
    strong: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face3"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#3E2723"/>
        <path d="M18 160 L18 110 Q18 96 34 96 L86 96 Q102 96 102 110 L102 160 Z" fill="#EFEBE9"/>
        <circle cx="60" cy="62" r="35" fill="#E6A688"/>
        <g clip-path="url(#face3)">
            <path d="M26 64 Q26 22 60 22 Q94 22 94 64 L94 72 Q94 90 60 90 Q26 90 26 72 Z" fill="#3E2723"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M42 50 Q48 46 56 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M64 50 Q72 46 78 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M52 76 Q60 80 68 76" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
        </g>
    </svg>`,
    young: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face4"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#1A237E"/>
        <path d="M20 160 L20 110 Q20 96 36 96 L84 96 Q100 96 100 110 L100 160 Z" fill="#0D1240"/>
        <circle cx="60" cy="62" r="35" fill="#E6A688"/>
        <g clip-path="url(#face4)">
            <path d="M28 64 Q28 24 60 24 Q92 24 92 64 L92 72 Q92 90 60 90 Q28 90 28 72 Z" fill="#212121"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M42 50 Q48 46 56 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M64 50 Q72 46 78 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M52 78 Q60 82 68 78" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
        </g>
    </svg>`,
    cyclist: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face5"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#1976D2"/>
        <path d="M20 160 L20 110 Q20 96 36 96 L84 96 Q100 96 100 110 L100 160 Z" fill="#0D47A1"/>
        <circle cx="60" cy="62" r="35" fill="#FFE0B2"/>
        <g clip-path="url(#face5)">
            <path d="M28 64 Q28 24 60 24 Q92 24 92 64 L92 72 Q92 90 60 90 Q28 90 28 72 Z" fill="#212121"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFE0B2"/>
            <path d="M42 50 Q48 46 56 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M64 50 Q72 46 78 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M52 78 Q60 82 68 78" stroke="#8D6E63" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
        </g>
    </svg>`,
    old: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face6"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#78909C"/>
        <path d="M20 160 L20 110 Q20 96 36 96 L84 96 Q100 96 100 110 L100 160 Z" fill="#546E7A"/>
        <circle cx="60" cy="62" r="35" fill="#E6A688"/>
        <g clip-path="url(#face6)">
            <path d="M26 64 Q26 18 60 18 Q94 18 94 64 L94 72 Q94 90 60 90 Q26 90 26 72 Z" fill="#BDBDBD"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M42 48 Q48 44 56 48" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M64 48 Q72 44 78 48" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M44 54 Q48 50 52 54" stroke="#5D4037" stroke-width="1.5" fill="none"/>
            <path d="M68 54 Q72 50 76 54" stroke="#5D4037" stroke-width="1.5" fill="none"/>
            <path d="M52 80 Q60 84 68 80" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
        </g>
    </svg>`,
    auntie: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face7"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#D81B60"/>
        <path d="M20 160 L20 110 Q20 96 36 96 L84 96 Q100 96 100 110 L100 160 Z" fill="#880E4F"/>
        <circle cx="60" cy="62" r="35" fill="#E6A688"/>
        <g clip-path="url(#face7)">
            <path d="M28 64 Q28 22 60 22 Q92 22 92 64 L92 72 Q92 90 60 90 Q28 90 28 72 Z" fill="#3E2723"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M42 50 Q48 46 56 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M64 50 Q72 46 78 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M44 54 Q48 50 52 54" stroke="#5D4037" stroke-width="1.5" fill="none"/>
            <path d="M68 54 Q72 50 76 54" stroke="#5D4037" stroke-width="1.5" fill="none"/>
            <path d="M52 78 Q60 82 68 78" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
        </g>
    </svg>`,
    vendor: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face8"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#43A047"/>
        <path d="M20 160 L20 110 Q20 96 36 96 L84 96 Q100 96 100 110 L100 160 Z" fill="#1B5E20"/>
        <circle cx="60" cy="62" r="35" fill="#E6A688"/>
        <g clip-path="url(#face8)">
            <path d="M26 64 Q26 22 60 22 Q94 22 94 64 L94 72 Q94 90 60 90 Q26 90 26 72 Z" fill="#212121"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M42 50 Q48 46 56 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M64 50 Q72 46 78 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M52 76 Q60 82 68 76" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
            <circle cx="60" cy="78" r="5" fill="#FFAB91" opacity="0.5"/>
        </g>
    </svg>`,
    player: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="face9"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#EF6C00"/>
        <path d="M20 160 L20 110 Q20 96 36 96 L84 96 Q100 96 100 110 L100 160 Z" fill="#E65100"/>
        <circle cx="60" cy="62" r="35" fill="#E6A688"/>
        <g clip-path="url(#face9)">
            <path d="M28 64 Q28 24 60 24 Q92 24 92 64 L92 72 Q92 90 60 90 Q28 90 28 72 Z" fill="#3E2723"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M42 50 Q48 46 56 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M64 50 Q72 46 78 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M52 78 Q60 82 68 78" stroke="#5D4037" stroke-width="2.5" fill="none"/>
            <path d="M55 68 L60 73 L65 68" stroke="#BCAAA4" stroke-width="2" fill="none"/>
        </g>
    </svg>`,
    chengguan: `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">
        <defs><clipPath id="faceCG"><circle cx="60" cy="62" r="34"/></clipPath></defs>
        <rect width="120" height="160" rx="18" fill="#1565C0"/>
        <path d="M18 160 L18 108 Q18 94 34 94 L86 94 Q102 94 102 108 L102 160 Z" fill="#0D47A1"/>
        <path d="M42 108 L78 108 L78 160 L42 160 Z" fill="#263238"/>
        <circle cx="60" cy="62" r="35" fill="#E6A688"/>
        <g clip-path="url(#faceCG)">
            <path d="M26 64 Q26 22 60 22 Q94 22 94 64 L94 72 Q94 90 60 90 Q26 90 26 72 Z" fill="#212121"/>
            <ellipse cx="60" cy="58" rx="30" ry="32" fill="#FFCCBC"/>
            <path d="M42 50 Q48 46 56 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <path d="M64 50 Q72 46 78 50" stroke="#3E2723" stroke-width="2.5" fill="none"/>
            <circle cx="48" cy="60" r="4" fill="#fff"/><circle cx="48" cy="60" r="2" fill="#111"/>
            <circle cx="72" cy="60" r="4" fill="#fff"/><circle cx="72" cy="60" r="2" fill="#111"/>
            <path d="M55 66 L60 71 L65 66" stroke="#BCAAA4" stroke-width="2" fill="none"/>
            <path d="M52 80 Q60 84 68 80" stroke="#5D4037" stroke-width="2.5" fill="none"/>
        </g>
        <rect x="38" y="90" width="44" height="10" rx="2" fill="#EF5350"/>
        <text x="60" y="97" text-anchor="middle" font-size="7" fill="#fff" font-family="sans-serif" font-weight="bold">城管</text>
    </svg>`
};

// ===== 城管画像（本地图片）=====
const CHENGGUAN_IMAGE_URL = 'images/chengguan/chengguan.jpg';

// ===== 获取自然对话 =====
function getCustomerDialog(customer, key) {
    if (!customer || !customer.dialogs) return '';
    const dialog = customer.dialogs[key];
    if (!dialog) return '';
    return pickOne(dialog);
}

// ===== 旁白/提示文案库 =====
const NARRATOR_HINTS = {
    idle: [
        '准备好今天的生意了吗？点击「开始营业」迎接顾客。',
        '又是新的一天，希望能卖个好价钱。',
        '瓜摊收拾利索了，开门迎客吧。'
    ],
    customerIncoming: [
        '有顾客过来了，打起精神招呼。',
        '来生意了，好好招待。',
        '这位看着不太好惹，小心应对。'
    ],
    ordering: [
        '听听顾客要什么瓜。',
        '先问清楚，再动手挑。',
        '别急着上手，等顾客点好。'
    ],
    selecting: [
        '顾客点好瓜了，从瓜架选对应瓜种即可。',
        '瓜架里有生瓜蛋子的话也可以选来赌一把。',
        '快点做决定，顾客耐心有限。'
    ],
    weighing: [
        '瓜放秤上了，可用吸铁石（重量+30%、价格+15%），也可直接确认交易。',
        '秤上的数字顾客也看得见，别太贪。',
        '吸铁石每日补充，消耗品记得省着用。'
    ],
    leaving: [
        '顾客走了，准备下一位。',
        '这单成了，继续。',
        '希望刚才那单没出岔子。'
    ],
    dayEnd: [
        '今天的顾客都招待完了，该收摊结账了。',
        '忙活一天，看看挣了多少。',
        '收摊吧，明天继续。'
    ]
};

function getNarratorHint(key) {
    return pickOne(NARRATOR_HINTS[key] || NARRATOR_HINTS.idle);
}

// ===== 任务树系统（三星成就）=====
// 每个成就有三级目标 tiers: [铜, 银, 金]
// 完成每级亮一颗星，每级独立奖励
const QUESTS = {
    // —— 主线成就 ——
    main_first_sale: {
        id: 'main_first_sale',
        title: '开张大吉',
        category: 'main',
        icon: 'confirm',
        trophy: 'cup',
        tiers: [
            { target: 1, description: '卖出第 1 个瓜', reward: { money: 20, reputation: 5 } },
            { target: 5, description: '累计卖出 5 个瓜', reward: { money: 30, reputation: 8 } },
            { target: 10, description: '累计卖出 10 个瓜', reward: { money: 50, reputation: 12 } }
        ],
        requirementType: 'sellMelon',
        prerequisites: [],
        shelf: 'top'
    },
    main_daily_profit: {
        id: 'main_daily_profit',
        title: '日进斗金',
        category: 'main',
        icon: 'money',
        trophy: 'coin',
        tiers: [
            { target: 30, description: '单日利润达 ¥30', reward: { money: 20, reputation: 5 } },
            { target: 80, description: '单日利润达 ¥80', reward: { money: 50, reputation: 10 } },
            { target: 150, description: '单日利润达 ¥150', reward: { money: 100, reputation: 15 } }
        ],
        requirementType: 'earnMoneySingleDay',
        prerequisites: ['main_first_sale'],
        shelf: 'top'
    },
    main_total_earn: {
        id: 'main_total_earn',
        title: '累计致富',
        category: 'main',
        icon: 'money',
        trophy: 'goldbar',
        tiers: [
            { target: 300, description: '累计利润达 ¥300', reward: { money: 50, reputation: 5 } },
            { target: 1000, description: '累计利润达 ¥1000', reward: { money: 100, reputation: 10 } },
            { target: 3000, description: '累计利润达 ¥3000', reward: { money: 200, reputation: 20 } }
        ],
        requirementType: 'earnMoney',
        prerequisites: ['main_daily_profit'],
        shelf: 'top'
    },
    main_reputation: {
        id: 'main_reputation',
        title: '声名远扬',
        category: 'main',
        icon: 'reputation',
        trophy: 'star',
        tiers: [
            { target: 30, description: '声望达 30', reward: { money: 20, reputation: 5 } },
            { target: 60, description: '声望达 60', reward: { money: 50, reputation: 10 } },
            { target: 100, description: '声望达 100', reward: { money: 200, reputation: 20 } }
        ],
        requirementType: 'reachReputation',
        prerequisites: ['main_first_sale'],
        shelf: 'middle'
    },
    main_huaqiang: {
        id: 'main_huaqiang',
        title: '华强退散',
        category: 'main',
        icon: 'upgrade',
        trophy: 'shield',
        tiers: [
            { target: 1, description: '首次遭遇华强', reward: { money: 50, reputation: 10 } },
            { target: 3, description: '成功应对华强 3 次', reward: { money: 150, reputation: 20 } },
            { target: 5, description: '完美通过华强考验 5 次', reward: { money: 300, reputation: 30 } }
        ],
        requirementType: 'surviveHuaqiang',
        prerequisites: ['main_reputation'],
        shelf: 'middle'
    },

    // —— 支线成就 ——
    branch_serve_customers: {
        id: 'branch_serve_customers',
        title: '服务能手',
        category: 'branch',
        icon: 'customers',
        trophy: 'handshake',
        tiers: [
            { target: 10, description: '累计服务 10 位顾客', reward: { money: 30, reputation: 5 } },
            { target: 30, description: '累计服务 30 位顾客', reward: { money: 60, reputation: 8 } },
            { target: 80, description: '累计服务 80 位顾客', reward: { money: 120, reputation: 15 } }
        ],
        requirementType: 'serveCustomers',
        prerequisites: ['main_first_sale'],
        shelf: 'middle'
    },
    branch_sell_local: {
        id: 'branch_sell_local',
        title: '本地瓜王',
        category: 'branch',
        icon: 'melon',
        trophy: 'melon',
        tiers: [
            { target: 20, description: '卖出 20 个本地西瓜', reward: { money: 30, reputation: 5 } },
            { target: 50, description: '卖出 50 个本地西瓜', reward: { money: 60, reputation: 10 } },
            { target: 100, description: '卖出 100 个本地西瓜', reward: { money: 120, reputation: 15 } }
        ],
        requirementType: 'sellMelonType',
        requirementParam: { melon: 'normal' },
        prerequisites: ['main_first_sale'],
        shelf: 'bottom'
    },
    branch_sell_qilin: {
        id: 'branch_sell_qilin',
        title: '麒麟达人',
        category: 'branch',
        icon: 'melon',
        trophy: 'melon',
        tiers: [
            { target: 10, description: '卖出 10 个麒麟瓜', reward: { money: 20, reputation: 5 } },
            { target: 30, description: '卖出 30 个麒麟瓜', reward: { money: 50, reputation: 8 } },
            { target: 60, description: '卖出 60 个麒麟瓜', reward: { money: 100, reputation: 12 } }
        ],
        requirementType: 'sellMelonType',
        requirementParam: { melon: 'qilin' },
        prerequisites: ['main_first_sale'],
        shelf: 'bottom'
    },
    branch_no_complaint: {
        id: 'branch_no_complaint',
        title: '零投诉标兵',
        category: 'branch',
        icon: 'honest',
        trophy: 'medal',
        tiers: [
            { target: 3, description: '连续 3 天零投诉', reward: { money: 30, reputation: 8 } },
            { target: 7, description: '连续 7 天零投诉', reward: { money: 80, reputation: 15 } },
            { target: 15, description: '连续 15 天零投诉', reward: { money: 150, reputation: 25 } }
        ],
        requirementType: 'noComplaintStreak',
        prerequisites: ['main_first_sale'],
        shelf: 'middle'
    },
    branch_cheat: {
        id: 'branch_cheat',
        title: '偷天换日',
        category: 'branch',
        icon: 'cheat',
        trophy: 'mask',
        tiers: [
            { target: 5, description: '生瓜替换成功 5 次', reward: { money: 30, reputation: 0 } },
            { target: 15, description: '生瓜替换成功 15 次', reward: { money: 60, reputation: 0 } },
            { target: 30, description: '生瓜替换成功 30 次', reward: { money: 120, reputation: 0 } }
        ],
        requirementType: 'cheatSuccess',
        prerequisites: ['main_first_sale'],
        shelf: 'bottom'
    },
    branch_upgrade: {
        id: 'branch_upgrade',
        title: '摊位升级狂',
        category: 'branch',
        icon: 'upgrade',
        trophy: 'hammer',
        tiers: [
            { target: 2, description: '升级摊位 2 次', reward: { money: 50, reputation: 5 } },
            { target: 5, description: '升级摊位 5 次', reward: { money: 100, reputation: 10 } },
            { target: 10, description: '升级摊位 10 次', reward: { money: 200, reputation: 20 } }
        ],
        requirementType: 'upgradeLevel',
        prerequisites: ['main_first_sale'],
        shelf: 'bottom'
    },
    branch_magnet: {
        id: 'branch_magnet',
        title: '吸铁石爱好者',
        category: 'branch',
        icon: 'magnet',
        trophy: 'magnet',
        tiers: [
            { target: 5, description: '使用吸铁石 5 次', reward: { money: 20, reputation: 3 } },
            { target: 20, description: '使用吸铁石 20 次', reward: { money: 50, reputation: 5 } },
            { target: 50, description: '使用吸铁石 50 次', reward: { money: 100, reputation: 10 } }
        ],
        requirementType: 'useMagnet',
        prerequisites: ['main_first_sale'],
        shelf: 'bottom'
    },

    // —— 收藏成就（遇到顾客）——
    coll_meet_henchmen: {
        id: 'coll_meet_henchmen',
        title: '华强团伙',
        category: 'collection',
        icon: 'customers',
        trophy: 'gang',
        tiers: [
            { target: 1, description: '遇到 1 位华强小弟', reward: { money: 20, reputation: 3 } },
            { target: 2, description: '遇到 2 位华强小弟', reward: { money: 40, reputation: 5 } },
            { target: 4, description: '集齐华强团伙全员', reward: { money: 80, reputation: 10 } }
        ],
        requirementType: 'encounterCustomerGroup',
        requirementParam: { group: ['huaqiang', 'sidekickBlack', 'sidekickStrong', 'sidekickYoung'] },
        prerequisites: [],
        shelf: 'middle'
    },
    coll_meme_customers: {
        id: 'coll_meme_customers',
        title: '梗图收藏家',
        category: 'collection',
        icon: 'customers',
        trophy: 'camera',
        tiers: [
            { target: 5, description: '遇到 5 位梗顾客', reward: { money: 30, reputation: 5 } },
            { target: 10, description: '遇到 10 位梗顾客', reward: { money: 80, reputation: 10 } },
            { target: 20, description: '遇到 20 位梗顾客', reward: { money: 150, reputation: 20 } }
        ],
        requirementType: 'encounterMemeCount',
        prerequisites: [],
        shelf: 'top'
    },

    // —— 天气成就 ——
    weather_rain_sales: {
        id: 'weather_rain_sales',
        title: '雨中坚守',
        category: 'weather',
        icon: 'heavyRain',
        trophy: 'umbrella',
        tiers: [
            { target: 5, description: '雨天卖出 5 个瓜', reward: { money: 20, reputation: 5 } },
            { target: 15, description: '雨天卖出 15 个瓜', reward: { money: 50, reputation: 8 } },
            { target: 30, description: '雨天卖出 30 个瓜', reward: { money: 100, reputation: 15 } }
        ],
        requirementType: 'weatherSales',
        requirementParam: { weather: 'heavyRain' },
        prerequisites: [],
        shelf: 'top'
    },
    weather_thunder_cheat: {
        id: 'weather_thunder_cheat',
        title: '雷雨夜惊魂',
        category: 'weather',
        icon: 'cheat',
        trophy: 'lightning',
        tiers: [
            { target: 1, description: '雷雨天作弊未被发现', reward: { money: 30, reputation: 5 } },
            { target: 3, description: '雷雨天作弊成功 3 次', reward: { money: 60, reputation: 8 } },
            { target: 5, description: '雷雨天作弊成功 5 次', reward: { money: 100, reputation: 12 } }
        ],
        requirementType: 'weatherNoCheat',
        requirementParam: { weather: 'thunderstorm' },
        prerequisites: [],
        shelf: 'top'
    },
    weather_scorching_sales: {
        id: 'weather_scorching_sales',
        title: '烈日当空',
        category: 'weather',
        icon: 'scorching',
        trophy: 'sun',
        tiers: [
            { target: 5, description: '烈日天服务 5 位顾客', reward: { money: 20, reputation: 5 } },
            { target: 15, description: '烈日天服务 15 位顾客', reward: { money: 50, reputation: 8 } },
            { target: 30, description: '烈日天服务 30 位顾客', reward: { money: 100, reputation: 15 } }
        ],
        requirementType: 'weatherSales',
        requirementParam: { weather: 'scorching' },
        prerequisites: [],
        shelf: 'middle'
    },

    // —— 城管成就 ——
    chengguan_avoid: {
        id: 'chengguan_avoid',
        title: '猫鼠游戏',
        category: 'chengguan',
        icon: 'warning',
        trophy: 'cat',
        tiers: [
            { target: 3, description: '连续躲过 3 次城管', reward: { money: 40, reputation: 5 } },
            { target: 10, description: '连续躲过 10 次城管', reward: { money: 100, reputation: 12 } },
            { target: 20, description: '连续躲过 20 次城管', reward: { money: 200, reputation: 20 } }
        ],
        requirementType: 'chengguanAvoidStreak',
        prerequisites: ['main_first_sale'],
        shelf: 'bottom'
    },
    chengguan_hide_magnet: {
        id: 'chengguan_hide_magnet',
        title: '万磁王',
        category: 'chengguan',
        icon: 'magnet',
        trophy: 'safe',
        tiers: [
            { target: 1, description: '首次成功藏起吸铁石', reward: { money: 40, reputation: 8 } },
            { target: 5, description: '成功藏起吸铁石 5 次', reward: { money: 80, reputation: 12 } },
            { target: 10, description: '成功藏起吸铁石 10 次', reward: { money: 150, reputation: 20 } }
        ],
        requirementType: 'chengguanHideMagnet',
        prerequisites: ['main_first_sale'],
        shelf: 'bottom'
    },
    chengguan_profit_after_fine: {
        id: 'chengguan_profit_after_fine',
        title: '越挫越勇',
        category: 'chengguan',
        icon: 'money',
        trophy: 'phoenix',
        tiers: [
            { target: 1, description: '被罚后当日仍盈利', reward: { money: 50, reputation: 8 } },
            { target: 3, description: '被罚后盈利 3 次', reward: { money: 100, reputation: 12 } },
            { target: 5, description: '被罚后盈利 5 次', reward: { money: 180, reputation: 20 } }
        ],
        requirementType: 'chengguanProfitAfterFine',
        prerequisites: ['main_first_sale'],
        shelf: 'middle'
    }
};

// 暴露到全局
if (typeof window !== 'undefined') {
    window.WATERMELONS = WATERMELONS;
    window.CUSTOMERS = CUSTOMERS;
    window.DIFFICULTY_LABELS = DIFFICULTY_LABELS;
    window.HUAQIANG_DIALOG_FLOW = HUAQIANG_DIALOG_FLOW;
    window.GAME_CONFIG = GAME_CONFIG;
    window.GAME_MODES = GAME_MODES;
    window.DAILY_TIPS = DAILY_TIPS;
    window.SPECIAL_EVENTS = SPECIAL_EVENTS;
    window.MESSAGES = MESSAGES;
    window.DAILY_GOALS = DAILY_GOALS;
    window.REPUTATION_LEVELS = REPUTATION_LEVELS;
    window.WEATHER_TYPES = WEATHER_TYPES;
    window.TIME_PERIODS = TIME_PERIODS;
    window.UPGRADES = UPGRADES;
    window.MELON_SHELVES = MELON_SHELVES;
    window.QUESTS = QUESTS;
    window.ICONS = ICONS;
    window.SVG_AVATARS = SVG_AVATARS;
    window.CHENGGUAN_IMAGE_URL = CHENGGUAN_IMAGE_URL;
    window.getCustomerDialog = getCustomerDialog;
    window.getNarratorHint = getNarratorHint;
    window.SCENE_MAIN_BG = SCENE_MAIN_BG;
    window.SCENE_BG_SUNNY = SCENE_BG_SUNNY;
    window.SCENE_BG_CLOUDY = SCENE_BG_CLOUDY;
    window.SCENE_BG_RAINY = SCENE_BG_RAINY;
    window.SCENE_BG_FOGGY = SCENE_BG_FOGGY;
    window.SCENE_BG_SUNSET = SCENE_BG_SUNSET;
}
