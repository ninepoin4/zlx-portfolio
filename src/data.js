export const FILMS = {
  'w-aesthetic-a': {
    title: '珠光',
    spec: 'SPECULAR LOCK · 20s',
    group: 'brand',
    groupLabel: '品牌视觉',
    note: '用局部重绘锁死高反光珍珠吊坠的轮廓与高光区，只放开锁骨与光影微动。',
  },
  'w-aesthetic-b': {
    title: '海石',
    spec: 'BAROQUE CONSISTENCY · 12s',
    group: 'brand',
    groupLabel: '品牌视觉',
    note: '巴洛克异形珠在运动帧里最易变圆；通过多视角参考约束保住天然凹凸质感。',
  },
  'w-detail-b': {
    title: '克制',
    spec: 'DETAIL PIPELINE · 15s',
    group: 'detail',
    groupLabel: '详情页',
    note: '珠宝详情页标准化产出：珠纹金圈与梯方钻细节稳定保留，支持直接换款复用模板。',
  },
  'w-detail-c': {
    title: '留白',
    spec: 'OBJECT TRACKING · 15s',
    group: 'detail',
    groupLabel: '详情页',
    note: '验证小件耳饰在大景别人物转头时的时序稳定性，抑制耳畔金属边缘闪烁。',
  },
  'w-product-poem': {
    title: '香篆',
    spec: 'MOOD REEL · 20s',
    group: 'mood',
    groupLabel: '意象/氛围',
    note: '麻布、香炉、串珠纯视觉叙事，无台词与口播，验证 LumaForge 的意境镜头节奏。',
  },
  'w-zen-a': {
    title: '静观',
    spec: 'AMBIENT · 30s',
    group: 'mood',
    groupLabel: '意象/氛围',
    note: '慢节奏长镜头氛围模板，配合环境声场与轻字幕，用于高客单文玩/珠宝种草。',
  },
  'w-zen-b': {
    title: '合十',
    spec: 'AMBIENT · 30s',
    group: 'mood',
    groupLabel: '意象/氛围',
    note: '测试手部交叠姿态与佛珠串珠的穿插遮挡控制，降低多指畸变率。',
  },
  'w-detail-a': {
    title: '拨发',
    spec: 'DETAIL PIPELINE · 15s',
    group: 'detail',
    groupLabel: '详情页',
    note: '发丝遮挡耳饰的动态恢复测试，保证拨发瞬间珠宝重新显现的形貌一致。',
  },

  'w-product-talk': {
    title: '金丝',
    spec: 'VOICEOVER · 25s',
    group: 'talk',
    groupLabel: '口播/剧情',
    note: '商品卖点先经人工审稿，再驱动数字人口播与特写镜头混剪对齐。',
  },
  'w-talk-a': {
    title: '白珠',
    spec: 'VOICEOVER · 25s',
    group: 'talk',
    groupLabel: '口播/剧情',
    note: '口播节奏与花字卡片对齐模板，针对首饰近景做动态焦点切换。',
  },


  'w-ring': {
    title: '环光',
    spec: 'RING MACRO · 15s',
    group: 'brand',
    groupLabel: '珠宝展示',
    note: '戒指单品类模板：手是唯一主体，脸不入画；五个固定手势叠上掌心托戒、条纹玻璃杯三种持有方式，软光硬光双版对照。',
  },
  'w-swap': {
    title: '变妆',
    spec: 'LOOK CHANGE · 13s',
    group: 'brand',
    groupLabel: '人物变妆',
    note: '素颜自拍一镜到底 6 个动作，4.5 秒硬切压在 BGM 的 drop 上，后半段换成全妆模特光；项链链节与珠位逐点验证不漂。',
  },  'w-strand': {
    title: '珠串',
    spec: 'VOICEOVER · 35s',
    group: 'talk',
    groupLabel: '口播/剧情',
    note: '珍珠手串单品类口播：手部托珠做质感特写，再上手腕验证珠径与腕围比例；白光灯箱下珠光层次与孔位在运动帧里保持稳定。',
  },
  'w-ugc': {
    title: '链话',
    spec: 'UGC VOICEOVER · 19s',
    group: 'talk',
    groupLabel: '口播/剧情',
    note: '素人自拍机位的一镜口播，窗边自然光；小画幅里也要保住心形珍珠吊坠的链节顺序与金属高光，成片按平台原生感调色。',
  },
  'w-store': {
    title: '店播',
    spec: 'STORE VOICEOVER · 29s',
    group: 'talk',
    groupLabel: '口播/剧情',
    note: '线下门店实景口播：走位带出专柜与品牌墙，再切手部试戴特写。同一人跨六个机位保持一致，可直接用于本地商家投放。',
  },

};

export const WORKS = [
  {
    slug: 'w-aesthetic-a',
    title: '珠光',
    spec: 'SPECULAR LOCK · 20s',
    cat: '品牌视觉',
    dur: 20,
    year: 2026,
    accent: '#e2452a',
    desc: '高反光珍珠在图生视频中最容易“融化”或乱飘高光。这条片子用局部遮罩锁死吊坠形貌，只放开锁骨皮肤与环境光微动，20 秒镜头一次通过审核。',
  },
  {
    slug: 'w-aesthetic-b',
    title: '海石',
    spec: 'BAROQUE CONSISTENCY · 12s',
    cat: '产品意象',
    dur: 12,
    year: 2026,
    accent: '#4f78a8',
    desc: '巴洛克异形珠在 AI 视频生成里极易被模型“平滑成正圆”。通过多角度参考图输入约束几何轮廓，保留天然凹凸光泽与海水礁石的湿润反射。',
  },
  {
    slug: 'w-detail-b',
    title: '克制',
    spec: 'DETAIL PIPELINE · 15s',
    cat: '详情页模板',
    dur: 15,
    year: 2026,
    accent: '#829460',
    desc: '珠宝详情页 15 秒标准流水线输出：珠纹金圈与梯方钻切割面稳定不糊，成片素材留存任务目录，后续换款仅替换后期包装模板即可批量交付。',
  },
  {
    slug: 'w-detail-c',
    title: '留白',
    spec: 'OBJECT TRACKING · 15s',
    cat: '详情页模板',
    dur: 15,
    year: 2026,
    accent: '#c9935b',
    desc: '大景别人物转头场景下，小体积耳饰通常会在运动模糊中丢失或闪烁。这条片子重点稳住了耳坠高光与轮廓追踪，直接用于详情页主图视频。',
  },
  {
    slug: 'w-ring',
    title: '环光',
    spec: 'RING MACRO · 15s',
    cat: '珠宝展示',
    dur: 15,
    year: 2026,
    accent: '#c98b9c',
    desc: '一枚戒指撑起 15 秒：手是唯一主体，脸全程不入画。五个固定手势套到肩侧举戒、掌心托戒、手握条纹玻璃杯三种持有方式，最后落在珠面微距；软光与硬光各跑一版做对照，戒臂细边和钻簇星芒都不塌。',
  },
  {
    slug: 'w-swap',
    title: '变妆',
    spec: 'LOOK CHANGE · 13s',
    cat: '人物变妆',
    dur: 13,
    year: 2026,
    accent: '#b08a6a',
    desc: '前半段素颜自拍一镜到底 6 个动作，4.5 秒处硬切压在 BGM 的 drop 上，后半段换成全妆黑外套的模特光。同房间、同机位、只换状态，项链的链节间距与吊坠位置在切换前后逐点对齐。',
  },
];

export const WORKBENCH_ZONES = {
  '01': {
    code: '01 / INPUT',
    title: '产品图与货号读取',
    summary: '支持上传 1–6 张白底图、细节图或模特佩戴图，也可直接输入 SKU 货号从本地 NAS 自动拉取素材。',
    detail: '自动剥离冗余背景并提取产品核心结构特征，避免后续分镜发生款式漂移。',
    sample: '"input": { "skus": ["DR-P204"], "images": 3, "source": "nas_mount" }',
  },
  '02': {
    code: '02 / REFERENCE',
    title: '可选参考约束（防抽卡失真）',
    summary: '支持分别传入「模特脸型/气质」「拍摄地点光线」「最长 15s 运镜参考视频」，不传则走风格默认库。',
    detail: '专门用来卡住珠宝体积感与人脸一致性，解决纯文字提示词在商业交付里的随机性。',
    sample: '"refs": { "model": "warm_editorial", "motion_clip_sec": 8.4 }',
  },
  '03': {
    code: '03 / STYLE & GATE',
    title: '风格模板 + 文案先审闸门',
    summary: '内置 18 类产品知识库与 5 种成片节奏（高级展示 / 实用介绍 / 卡点混剪等），支持 10–40 秒动态配镜。',
    detail: '关键设计：AI 先输出卖点与口播/字幕稿并暂停，人工确认文案后再调视频生成模型，不把算力浪费在废稿上。',
    sample: '"gate": "copy_approved", "style": "editorial", "duration": 22',
  },
  '04': {
    code: '04 / COMPOSITE',
    title: '5 套非破坏性后期模板',
    summary: '典雅留白、极简白字、大字冲击、杂志排版、通勤日常五套包装；字幕、花字、配音与 Logo 独立合成。',
    detail: '客户改字、换配色或切语种时，仅重跑 FFmpeg 后期合成与 edit_plan.json，原始视频素材零重生成。',
    sample: '"post": { "template": "editorial_serif", "re_render_video": false }',
  },
};

export const SIM_CASES = [
  {
    id: 'editorial',
    label: '高级展示 · 珠光',
    slug: 'w-aesthetic-a',
    styleTag: '01 / EDITORIAL · 22s',
    inputNote: '白底珍珠吊坠图 × 2 + 锁骨佩戴参考',
    copyDraft: '「南洋海水珠只留一束侧逆光，不靠滤镜，靠表面天然晕彩说话。」',
    postNote: '典雅留白模板 · 细衬线标题 + 暖调压暗 + 零花字',
    rawNote: '纯生图母版 · 仅锁定首饰形貌与皮肤呼吸光影',
    jsonSnippet: `{
  "style": "editorial_01",
  "duration": 22,
  "copy_gate": "approved",
  "shots": ["macro_pearl", "clavicle_pan", "rim_light"],
  "post_template": "serif_minimal",
  "regenerate_video": false
}`,
  },
  {
    id: 'poem',
    label: '产品意象 · 香篆',
    slug: 'w-product-poem',
    styleTag: '03 / POEM · 20s',
    inputNote: '盘香/串珠静物图 × 3 + 麻布台面约束',
    copyDraft: '「无口播纯意境：烟气、粗麻纹理与手串微距，节奏留足气口。」',
    postNote: '极简白字模板 · 右侧竖排短句 + 环境音铺底',
    rawNote: '纯生图母版 · 烟雾粒子与颗粒质感直出',
    jsonSnippet: `{
  "style": "mood_poem_03",
  "duration": 20,
  "voiceover": null,
  "shots": ["linen_macro", "incense_rise", "bead_tilt"],
  "post_template": "clean_white",
  "regenerate_video": false
}`,
  },
  {
    id: 'detail',
    label: '详情拆解 · 克制',
    slug: 'w-detail-b',
    styleTag: '02 / DETAIL · 15s',
    inputNote: '珠纹金圈戒指图 × 4 + 海边黄昏色调参考',
    copyDraft: '「15 秒直给细节：18K 金珠边 + 梯方钻火彩，适配电商主图首屏。」',
    postNote: '杂志排版模板 · 顶部左对齐参数标签 + 底部双语字幕',
    rawNote: '纯生图母版 · 多帧保持戒圈珠纹细节不糊',
    jsonSnippet: `{
  "style": "detail_page_02",
  "duration": 15,
  "aspect": "1080x1920",
  "shots": ["ring_orbit", "wear_hand", "diamond_glint"],
  "post_template": "magazine_grid",
  "regenerate_video": false
}`,
  },
];

export const SYSTEMS = [
  {
    no: '01',
    name: 'LumaForge',
    en: 'IMAGE → FILM PIPELINE',
    main: true,
    desc: '把电商视频从“人工抽卡”做成工程流水线：产品图进，先跑卖点识别与文案审核闸门，再调分镜生成与 FFmpeg 非破坏性后期合成，直出 1080×1920 成片。',
    archNote: '核心降本点：文案审核与后期模板彻底解耦。真实业务已跑通 2,000+ 次，改稿不再重烧视频模型算力。',
    tags: ['FastAPI', 'MiniMax H3', 'FFmpeg', 'edit_plan.json'],
    fig: 'frames',
  },
  {
    no: '02',
    name: '珠影工场',
    en: 'PEARLCUT STUDIO',
    desc: '服务珠宝短视频团队的本地化工作台：把 NAS 素材检索、口播/字幕脚本生成、配音对齐与批量压制串成单页工具，支撑日常日更产出。',
    archNote: '针对高反光材质与竖屏构图做预设绑定，剪辑环节整体提效 200%。',
    tags: ['Python', 'FFmpeg', 'ComfyUI'],
    fig: 'timeline',
  },
  {
    no: '03',
    name: '知序 Paper Studio',
    en: 'RESEARCH WORKBENCH',
    desc: '先方案、再成稿的研究工作台：输入题目先给出三条差异化研究路径，选定后自动生成带文献引用绑定、三线表与统计图表的完整文稿，支持一键导出 Word / PDF。',
    archNote: '避免大模型直接写长文跑偏，用“三选一结构锚点 + 文献硬绑定”控制幻觉。',
    tags: ['Node.js', 'Vite', 'TypeScript'],
    fig: 'paper',
  },
  {
    no: '04',
    name: '企业 ComfyUI 出图台',
    en: 'ATELIER WEBUI',
    desc: '在电商 IT 部从 0 搭建的内部 AI 生图平台：把复杂节点图与 LoRA 参数封装成美工和运营都能直接上手的 Web 表单，稳定交付商品图与详情页素材。',
    archNote: '配套部门规范与内训落地，最终让美工部日常出图整体提效 300%。',
    tags: ['ComfyUI', 'WebUI', 'LoRA'],
    fig: 'nodes',
  },
];

export const LAB = [
  ['影游 Yingyou', 'AIGC 视频节点编排与分支互动叙事原型'],
  ['Pulse Sonora', 'Three.js 实时音频频谱响应式视觉实验'],
  ['Rust Liner', 'Three.js 低多边形无尽轨道跑酷原型'],
];

export const STATS = [
  { value: 400, suffix: '万+', label: '全平台累计内容播放' },
  { value: 2000, suffix: '+', label: '真实工作流交付运行' },
  { value: 300, suffix: '%', label: '美工部门出图提效' },
  { value: 8000, suffix: '+', label: '自媒体矩阵沉淀粉丝' },
];

export const CV = [
  [
    '2026.08 — 至今',
    '杭州戴拉珠宝传媒有限公司',
    'AI 应用工程师',
    '主导搭建 LumaForge 图像成片产线与 ComfyUI 珠宝视频工作流，解决高反光材质一致性与批量交付问题。',
  ],
  [
    '2025.09 — 2026.08',
    '临沂斯塔克电子商务有限公司',
    'AI 应用工程师 · IT 部',
    '从 0 搭建企业 ComfyUI 后端与可视化 WebUI 出图台，结合 Coze/Python 开发内部自动化工具，美工部提效 300%。',
  ],
  [
    '2025.06 — 2025.09',
    '临沂火元素科技有限公司',
    '新媒体运营 · 海外短视频',
    '负责海外账号内容策划与数据复盘，把 AIGC 剪辑、字幕和脚本引入出海短视频日更流程。',
  ],
  [
    '2024.10 — 至今',
    '个人创作矩阵',
    '主理人 · B 站 / 小红书',
    'B 站 AI 听书频道播放 300 万+，小红书 AI 资讯号百万级浏览，全平台累计 400 万+ 播放。',
  ],
  [
    '2021.09 — 2025.06',
    '烟台南山学院',
    '市场营销 · 本科',
    '营销管理专业背景，结合自修工程开发与音乐编曲/写作，更关注业务转化与真实交付成本。',
  ],
];
