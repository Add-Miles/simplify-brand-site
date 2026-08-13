# PRD：Simplify 品牌官网首页（改版交付）

| 字段 | 内容 |
|------|------|
| 文档类型 | 体验 / 品牌落地页 PRD（改版交付 + 研发交接） |
| 产品名称 | Simplify 品牌官网首页 |
| 公司 | 深圳简界智元科技有限公司（Simplify） |
| 版本 | v2.0（2026-08-08 当前冻结稿） |
| 状态 | 内容与 UI 已基本冻结；研发 / 展示用 |
| 中文地址 | https://add-miles.github.io/simplify-brand-site/ |
| 英文地址 | https://add-miles.github.io/simplify-brand-site/en/ |
| 代码仓库 | https://github.com/Add-Miles/simplify-brand-site |
| 现网对照 | https://simplify-net.com/（原官网，招聘 / 关于 / 法律等外链仍指向此处） |

---

## 1. 背景与目标

### 1.1 背景

- 公司已有正式官网 `simplify-net.com`，结构偏传统信息站。
- 需要一份**面向对外展示与研发对齐的品牌首页**，讲清「公司是谁、做什么、站在什么战略上」，而不是堆功能列表。
- 本项目在独立仓库实现静态品牌页，并支持中英双语；部分二级页（招聘、关于、法律）暂链回现网。

### 1.2 问题陈述

| 问题 | 说明 |
|------|------|
| 定位不清 | 原首页偏「公司 + 产品入口」混排，缺少统一论点 |
| 叙事弱 | 难以一眼理解「Simplify 为何存在」 |
| 展示不完整 | 团队背景与业务三条线信息层级不齐 |
| 双语策略 | 英文若直译会中式英文；需按中文语义重写 |

### 1.3 目标

1. 首屏建立公司论点：**创造变容易 ≠ 世界变简单；稀缺能力是「变简单」**。
2. 三条业务以**战略表述**呈现：云计算 / AI 应用 / 量化金融。
3. 产品区只推 **Flash Launch**（云计算线上的可感知产品）。
4. 核心团队 + 背景机构：黑底、人物卡滚动、机构 logo 跑马灯；结构锁定。
5. 中英文**结构一致、动效一致**；文案为语义对齐，非词对词翻译。

### 1.4 非目标（本版不做）

- 不替换 `simplify-net.com` 全站 CMS / 后台。
- 不做博客、新闻流、完整登录体系。
- 核心团队**不放照片 / 长简介**（预留位已去掉；后续加图再开需求）。
- 不在本静态页做招聘录入与 CRM。

---

## 2. 用户与场景

| 角色 | 场景 | 期望 |
|------|------|------|
| 潜在合作方 | 扫描公司是谁、是否可合作 | 读懂论点 → 业务 → 联系 |
| 求职 / 研发同学 | 看团队与产品方向 | 团队可信、产品入口清晰 |
| 内部对齐（本 PRD 主读者） | 研发按文档理解「改了什么、怎么做」 | 可按区块验收、可对照文案表 |

---

## 3. 原始方案 vs 本改版

### 3.1 原官网（简化对照）

| 维度 | 原 `simplify-net.com`（概括） | 本品牌页 v2 |
|------|------------------------------|-------------|
| 定位 | 公司信息站 + 多入口 | 单一叙事的品牌首页 |
| 首屏 | 愿景类标语 / 常规 hero | 三行公司论点 + 品牌 mark + CTA |
| 业务 | 信息散、或与产品边界模糊 | 固定三条战略文案 |
| 产品 | 可能与业务混讲 | 独立 Flash Launch 产品段 |
| 团队 | 领导页在子站 | 首页卡片轮播 + 背景机构跑马灯 |
| 语言 | 中英可能跨站跳转 | 同设计体系下 `./` 与 `./en/` |

### 3.2 本轮主要改动清单（研发视角）

| 模块 | 改了什么 | 怎么做的 |
|------|----------|----------|
| 信息架构 | 明确：Hero → 业务 → 产品 → 团队 → 背景 → 联系 → 页脚 | 单页锚点 + 固定顶栏 |
| 首屏 | 三行论点锁定；地球视频背景 | HTML 三段 span + CSS 断行控制 |
| 业务 | 战略短文，去执行层细节 | 文案表见 §6；UI 为三列 `work-rail` |
| 产品 | Flash Launch 导语压成单行可读 | 文案缩短 + 宽屏 `nowrap` |
| 团队 | 去简介/引号/字母头像；黑底；彩色 logo | Swiper 轮播 + 中卡上浮 |
| 背景机构 | 连续跑马灯；彩色 logo | 双轨 HTML + CSS animation |
| 英文 | 整页语义重写（非机译） | `en/index.html` 独立文案，同源 CSS/JS |
| 顶栏 | 滚动由全宽底栏变为胶囊毛玻璃 | `js/site.js` 写 `--scroll` |
| 锁定区 | 团队 + 背景结构/动效禁止擅自改 | 见 §8 |

---

## 4. 信息架构（IA）

```
[固定顶栏] Logo | 业务 产品 团队 背景 联系 | 招聘* 关于* | CTA 商务合作
           *外链现网

[Hero]     论点三行 → 品牌 mark → CTA（商务合作 / 了解业务）
[业务]     三条业务方向
[产品]     Flash Launch + 三点 + 外链
[团队]     核心团队轮播
[背景]     背景机构跑马灯（与团队同 section）
[联系]     商务邮箱 + 招聘入口
[页脚]     品牌句 + 中英切换 + 导航/公司/法律
```

### 4.1 锚点 ID（中英共用）

| ID | 中文章节 | 英文章节 |
|----|----------|----------|
| `#hero` | 首屏 | Hero |
| `#work` | 业务 | Business |
| `#products` | 产品 | Product |
| `#team` | 核心团队 | Core team |
| `#background` | 背景机构 | Background |
| `#contact` | 联系 | Contact |

---

## 5. 功能需求

### 5.1 顶栏与导航

| ID | 需求 | 验收 |
|----|------|------|
| NAV-01 | 顶栏固定；页顶透明/渐变，下滚变为圆角胶囊 + 毛玻璃 | 滚动过程无闪断 |
| NAV-02 | 内链激活态随滚动 section 变化 | IntersectionObserver |
| NAV-03 | 移动端汉堡菜单开合；点链后关闭 | 小屏可完成导航 |
| NAV-04 | CTA「商务合作 / Partner with us」→ `#contact` | 点击落地联系区 |
| NAV-05 | 招聘 / 关于点开现网对应语言路径 | 不 404 |

### 5.2 首屏

| ID | 需求 | 验收 |
|----|------|------|
| HERO-01 | 三行论点垂直居中；品牌 mark；两组 CTA | 一屏内主信息可读 |
| HERO-02 | 背景为地球视频；失败有 poster | 弱网可见静帧 |
| HERO-03 | 桌面端 L1/L2 尽量单行（防半句折行） | ≥900px 不断在短语中间 |
| HERO-04 | 中英论文句见 §6.1，非字面一一对译 | 评审认语义对齐 |

### 5.3 业务三栏

| ID | 需求 | 验收 |
|----|------|------|
| WORK-01 | 三栏等权：云计算 / AI 应用 / 量化金融 | 顺序固定 |
| WORK-02 | 文案为战略层，不写功能点细节 | 不含「浏览工具」等过细例子 |
| WORK-03 | 中文标题「业务方向」；英文 **Our businesses**（名词板块名，非 Where we focus） | 符合英文官网习惯 |

### 5.4 产品 Flash Launch

| ID | 需求 | 验收 |
|----|------|------|
| PROD-01 | 标题 Flash Launch + 导语 + 三点能力 | 结构完整 |
| PROD-02 | 导语桌面尽量单行 | 不出现尾词孤行 |
| PROD-03 | 主按钮 flashlaunch.net；次按钮文档 | 新窗口 `noopener` |

### 5.5 核心团队（结构锁定）

| ID | 需求 | 验收 |
|----|------|------|
| TEAM-01 | Swiper：居中、loop、autoplay ~2.2s | 进入区块后持续滚动 |
| TEAM-02 | 激活卡 `translateY(-60px)` 上浮（移动端约 -28px） | 与侧卡有明显层级 |
| TEAM-03 | 卡内：彩色背景 logo（学校在前）+ 姓名 + 职位；无长文、无引号、无字母头像 | 对照 §6.3 |
| TEAM-04 | 人员顺序固定：陈奕玮 → 唐宇 → 王鼎文 → 郭同顺 → 廖俊承 → 徐彼岸 → 郑宇琛 | 禁止改序 |
| TEAM-05 | 中英文**同一套 DOM 结构与动效**；仅标签/职位语言不同 | 对照打开 `/` 与 `/en/` |

### 5.6 背景机构（结构锁定）

| ID | 需求 | 验收 |
|----|------|------|
| BG-01 | Logo 单行连续跑马灯，复制两轨做无缝循环 | 动画持续位移 |
| BG-02 | `prefers-reduced-motion` 下仍保持跑马灯（品牌条，非一次性转场） | 减少动态效果系统下仍滚动 |
| BG-03 | 机构：港科大、港大、浸会、吉大、百度、大疆 | 全彩色，黑底上可辨 |
| BG-04 | 大疆使用 `dji-white.svg` 适配黑底 | 非黑 logo 看不见 |

### 5.7 联系与页脚

| ID | 需求 | 验收 |
|----|------|------|
| CON-01 | 商务邮箱 milessimplify@gmail.com | mailto 可用 |
| CON-02 | 招聘：现网职位 + career@simplify-net.com | 双入口 |
| FOOT-01 | 中英切换：`./` ↔ `./en/` | 不跳到旧站 English |
| FOOT-02 | 品牌收束句与首屏第三行一致 | 见 §6.1 |

### 5.8 中英策略

| ID | 需求 | 验收 |
|----|------|------|
| I18N-01 | 英文按中文**意图**重写，禁止直译导致中式标题 | 如「业务方向」→ Our businesses |
| I18N-02 | 中文改论点 / 产品导语时，**先评估**英文是否需动 | 文档与页面同步更新 |
| I18N-03 | 特效、IA、锁定块必须双语一致 | 同一 `site.js` / `site.css` |

---

## 6. 文案全集（冻结稿）

### 6.1 首屏论点（LOCKED 结构；第三句已迭代）

| 行 | 中文 | English（语义对齐） |
|----|------|---------------------|
| L1 | AI 正在让创造变得容易，但世界不会因此变得简单。 | AI makes creation easier—but it does not make the world simpler. |
| L2 | 让复杂变简单，是未来最稀缺的能力。 | Making complexity simple is becoming rare. |
| L3 | Simplify 为变简单而建。 | Simplify is built to make complexity simple. |

- 曾用「为此而建」/「为简单而建」→ 定稿 **为变简单而建**（「简单」是动作结果，需带「变」）。
- CTA 中：商务合作 / 了解业务  
- CTA 英：Partner with us / Our business  

### 6.2 业务

| 字段 | 中文 | English |
|------|------|---------|
| 眉标 | 业务 | Business |
| 标题 | 业务方向 | Our businesses |
| 01 标题 | 云计算 | Cloud infrastructure |
| 01 正文 | 面向开发与发布，建设可直接使用的云基础设施能力：缩短从代码到线上服务的路径，降低运维负担。 | Cloud capability built for shipping software: a shorter path from code to a live service, with less operational overhead. |
| 02 标题 | AI 应用 | AI products |
| 02 正文 | 面向真实业务场景，开发可落地的 AI 应用：优先服务明确需求，形成可持续使用的产品能力。 | AI applications for real operating environments—starting from concrete needs, and building product capability that holds up in use. |
| 03 标题 | 量化金融 | Quantitative finance |
| 03 正文 | 面向投资研究与资产配置，以 AI 辅助决策：把复杂市场信息组织成可判断、可执行的依据。 | AI-assisted decision support for research and portfolio work—turning noisy markets into judgments that can be acted on. |

**写作原则（业务）**

- 先面向什么、再做什么、再结果；偏战略。
- 不写实现细节（禁止又回到「自动浏览」等例子当对外定稿）。
- 云计算表述方向曾参考 Vercel 类产品叙事：上线路径、减运维，非机房硬件品牌。

### 6.3 产品 Flash Launch

| 字段 | 中文 | English |
|------|------|---------|
| 眉标 | 产品 | Product |
| 标题 | Flash Launch | Flash Launch |
| 导语 | 把网站与应用更快推上线：上传项目或连接仓库，检查后部署，拿到访问地址。 | Ship sites and apps faster—upload or connect a repo, check, deploy, and get a live URL. |
| 点 1 | 静态网站上线 / 支持上传项目文件夹，或从 GitHub 导入。适合纯 HTML 站点与构建产物。 | Static site deploy / Upload a project folder or import from GitHub. Built for plain HTML sites and ready-made build output. |
| 点 2 | 上线前检查 / 识别项目结构与发布入口，确认后再部署，减少上线后才发现缺文件的情况。 | Pre-launch checks / We identify project structure and entry points before deploy, so missing files are caught earlier—not after go-live. |
| 点 3 | 可访问地址 / 上线完成后提供公开访问链接，便于分享、演示与持续迭代。 | A live address / When deploy finishes, you get a public link for sharing, demos, and ongoing iteration. |
| 按钮 | 访问 Flash Launch / 查看文档 | Open Flash Launch / Documentation |

### 6.4 核心团队（顺序锁定）

| 顺序 | 姓名 | 中文职位行 | English 职位行 | Logo（学校在前） |
|------|------|------------|----------------|------------------|
| 1 | 陈奕玮 | 创始人兼 CEO · Jimmy Chen | Founder & CEO · Jimmy Chen | 香港浸会大学 |
| 2 | 唐宇 | 联合创始人兼 CTO · Yu Tang | Co-founder & CTO · Yu Tang | 港大 → 大疆 |
| 3 | 王鼎文 | 联合创始人兼 CPO · Dingwen Wang | Co-founder & CPO · Dingwen Wang | 港科大 → 百度 |
| 4 | 郭同顺 | 美股多空股票基金经理 · Tongshun Guo | US long/short equity portfolio manager · Tongshun Guo | 浸会 |
| 5 | 廖俊承 | 商务发展与商业合作 · Juncheng Liao | Business development & partnerships · Juncheng Liao | 浸会 |
| 6 | 徐彼岸 | 创始工程师 · Xu Bian | Founding engineer · Xu Bian | 浸会 |
| 7 | 郑宇琛 | 法务与运营 · Yuchen Zheng | Legal & operations · Yuchen Zheng | 吉大 → 港科大 |

- 区块标题：核心团队 / Core team  
- CTA：了解领导团队 → simplify-net.com leadership（中英文路径各用语言站）

### 6.5 背景机构

| 中文 | English |
|------|---------|
| 背景机构 | Background |

机构集合与 logo 资源见 `assets/logos/`：`hkust-word.png`, `hku.svg`, `hkbu.svg`, `jlu.png`, `baidu.svg`, `dji-white.svg`。

### 6.6 联系与页脚

| 字段 | 中文 | English |
|------|------|---------|
| 标题 | 与我们合作，或加入我们 | Work with us—or join us |
| 商务 | 商务合作 + 邮箱 | Business + email |
| 招聘 | 查看职位 / 投递邮件 | Open roles / Email us |
| 页脚品牌句 | Simplify 为变简单而建。 | Simplify is built to make complexity simple. |
| 主体 | 深圳简界智元科技有限公司 · 深圳 | Shenzhen Simplify Intelligent Technology Co., Ltd. · Shenzhen |

---

## 7. UI / 设计规格

### 7.1 视觉方向

| 项 | 规格 |
|----|------|
| 主题 | 全站深黑 `#060708`，高对比浅色字 |
| 字体 | 正文 Outfit；中文展示 Noto Serif SC（论点 / 标题） |
| 主 CTA | 米白底 `#f4f1ea`、深色字；ghost 为描边 |
| 禁止 | 紫渐变默认 AI 风、大面积暖米文档风、英雄区卡片化 |
| 参考气质 | 研究机构 / 高端科技官网；非 SaaS 营销落地页堆叠 |

### 7.2 布局原则

1. 首屏一个构图：论点 + brand + CTA + 全出血背景视频。  
2. 每节一职：业务 / 产品 / 团队 / 联系各干一件事。  
3. 团队区默认不用信息卡片堆 bio；交互型轮播卡允许存在。  
4. Logo 在黑底上保留彩色；大疆用白稿。

### 7.3 关键动效（中英共用 `js/site.js` + `css/site.css`）

| 动效 | 行为 |
|------|------|
| 顶栏 morph | 滚动 0→1 插值宽度 / 圆角 / 背景不透明 |
| 进入显示 | `[data-reveal].is-in` |
| 团队 Swiper | loop、居中、autoplay 2.2s、激活上浮 60px |
| 背景 marquee | `marquee-ltr` 约 28–40s 一圈；hover 暂停 |
| 锚点 | `scroll-padding-top: var(--nav)`，防顶栏遮挡内容 |

### 7.4 响应式

| 断点 | 行为 |
|------|------|
| &lt;820 | 汉堡导航 |
| &lt;900 | 论点允许折行（桌面 nowrap） |
| &lt;980 | 业务 / 产品由横变竖 |
| &lt;768 | 团队上浮减弱；跑马灯 logo 略缩小 |

### 7.5 关键文件

| 路径 | 职责 |
|------|------|
| `index.html` | 中文页 |
| `en/index.html` | 英文页（资源 `../`） |
| `css/site.css` | 全站样式 |
| `js/site.js` | 顶栏、导航激活、reveal、团队 Swiper |
| `vendor/swiper/*` | 轮播依赖 |
| `assets/*` | Logo、视频、favicon |

---

## 8. 锁定与变更边界

| 区域 | 锁定内容 | 允许 |
|------|----------|------|
| 首屏论点三行结构 | 三行格局；勿回堆小文案 | 仅产品明确要求改文案时改字 |
| 核心团队 | 顺序、人数、logo 组合、上浮、无照片无 bio | 修回归；后补照片另开 PRD |
| 背景机构 | 机构集合、跑马灯机制 | 修回归；加 logo 需全彩可辨 |
| 中英结构 | IA + 动效必须同步 | 文案语言不同；意图对齐 |

**同步定义（重要）**：中文有改动 → 评估英文是否需**对应意图**的改写；不是机翻同步。特效与 DOM 结构必须真同步。

---

## 9. 技术实现要求

| ID | 要求 |
|----|------|
| TECH-01 | 纯静态；GitHub Pages 可托管 |
| TECH-02 | 无强制构建步骤；本地 `python3 -m http.server` |
| TECH-03 | 资源版本用 query `?v=` 做缓存刷新 |
| TECH-04 | 视频静音循环；注意移动端流量（现配置 playsinline） |
| TECH-05 | 外链 `target=_blank` 需 `rel="noopener noreferrer"` |
| TECH-06 | 不提交无关私货目录（`_mileswang-skill` 等本地杂项） |

---

## 10. 验收清单（给研发）

- [ ] 中英首页均可打开，语言切换正确  
- [ ] 首屏三行论点文案 = §6.1  
- [ ] 业务三栏标题与正文 = §6.2  
- [ ] 产品导语与三点 = §6.3；桌面导语无孤行  
- [ ] 团队 7 人顺序与 logo = §6.4；autoplay + 上浮正常  
- [ ] 背景跑马灯持续位移  
- [ ] 顶栏滚动形态与锚点高亮正常  
- [ ] Flash Launch / 文档外链可用  
- [ ] 联系邮箱与招聘入口可用  
- [ ] 小屏导航与竖排业务可读  

---

## 11. 风险与后续

| 风险 / 后续 | 说明 |
|-------------|------|
| 现网一致性 | 招聘 / 关于 / 法律仍链 simplify-net.com，视觉可能不一致 |
| 公司英文全称 | 页脚英文法定名需公司法务确认 |
| 团队照片 | 现无照片；加图需设计规格与版权 |
| 产品段扩展 | 未来非 Flash Launch 产品需新区块，勿塞入冻结业务文案 |
| 正式域名 | Pages 为演示；生产域与 CNAME 另排期 |

---

## 12. 修订记录

| 日期 | 版本 | 说明 |
|------|------|------|
| 2026-08 | v1.x | 品牌首版、地球 hero、幻方气质尝试等历史迭代 |
| 2026-08-08 | v2.0 | 论点三行定稿；业务战略文案；团队黑底轮播 + 背景跑马灯；英文语义站；产品导语压行；「为变简单而建」 |

---

*本文档供研发同学理解改版范围与验收；实现以仓库 `main` 与 Pages 演示为准。*
