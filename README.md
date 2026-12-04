# 大麦网移动端仿站

> 高级网页设计 I · 三级项目
> 姓名：邵玉紫檬　学号：24002120416

使用原生 HTML5 + CSS3 + JavaScript（ES6）实现的「大麦网」移动端仿站。前台 9 个页面 + 后台管理 1 个页面，全站无前端框架、无构建工具、无 CDN 依赖。

后端采用**路径 A：真实后端 + 真实数据库**——Node.js + Express 提供 RESTful 接口，MySQL 8 持久化数据，前端通过 `fetch('/api/...')` 取数渲染，实现前后端分离。

---

## 一、功能一览

| 模块 | 功能点 |
| --- | --- |
| 首页 | 搜索栏（回车/点击跳搜索并记录历史）、轮播图（自动播放 + 指示点点击 + canvas 粒子动效）、分类入口、热门演出双列卡片、为你推荐列表 |
| 演出列表 | 分类筛选、按热度/价格/时间排序、分页、空状态 |
| 演出详情 | URL 传参 `?id=` 渲染、场馆/时间/时长信息、演出介绍、购票须知、场次选择、票价选择、收藏（本地存储）、底部固定购买栏 |
| 搜索 | 关键词过滤（输入防抖 + 接口搜索）、搜索历史（可清空）、结果分页数量提示 |
| 确认订单 | 场次/票价/购票人信息、数量加减（限 6 张）、应付金额实时计算、提交订单写入数据库 |
| 登录 | 图形验证码（canvas）、表单校验、密码摘要比对、token 登录态保持（localStorage）、登录后回跳 |
| 注册 | 用户名/手机号/密码/确认密码/验证码五重校验、用户名唯一校验（后端校验） |
| 个人中心 | 登录态展示、退出登录、订单 Tab、收藏 Tab、订单与收藏数量统计 |
| 管理后台 | 登录拦截、仪表盘（4 项汇总 + 2 张 canvas 图表）、演出 / 分类 / 用户三个实体的增删改查 + 搜索 + 分页、订单状态修改、恢复演示数据 |
| AI 智能选演出 | 自然语言提问，调用 OpenAI 兼容大模型接口返回推荐理由与演出；演出数据来自 `/api/shows`；未配置密钥时自动降级为本地关键词规则推荐 |

## 二、技术栈

**前端**

- **HTML5**：语义化标签、`viewport` 移动端适配、表单原生校验配合自定义校验
- **CSS3**：Flex + Grid 布局、CSS 变量、固定定位、`transition` 过渡、`@keyframes` 动画、媒体查询
- **JavaScript (ES6)**：`async/await`、`fetch`、`URLSearchParams` 传参、`localStorage` 持久化、`canvas` 绘图
- **无第三方库**：轮播、图表、验证码均为原生实现

**后端**

- **Node.js + Express**：RESTful 路由，`/api` 前缀，端口 8416，`express.static` 托管 `frontend/`
- **MySQL 8**：5 张业务表（`syzm_banner` / `syzm_category` / `syzm_show` / `syzm_user` / `syzm_order`），`mysql2` 连接池
- **鉴权**：自研 HMAC-SHA256 签名 token，`Authorization: Bearer` 传递，管理接口统一校验
- **统一响应**：`{ "code": 0, "msg": "ok", "data": ... }`，code=0 表示成功

### 视觉规范

| 项目 | 取值 |
| --- | --- |
| 主题色 | `#ff4d4f` |
| 页面背景 | `#f5f5f5` |
| 卡片 | 白色，圆角 `10px`，`0 4px 16px rgba(0,0,0,.06)` |
| 容器宽度 | `max-width: 420px` 居中 |
| 底部导航 | 固定底部，高 `60px` |
| 动画 | 指示点呼吸、弹窗缩放、Tab 下划线、加载旋转、卡片悬浮 |

## 三、目录结构

```
damai-h5/
├── frontend/                     前端静态资源（Express 托管）
│   ├── index.html                首页（一级）
│   ├── list.html                 演出列表（二级，分类 + 排序 + 分页）
│   ├── detail.html               演出详情（三级，?id= 传参）
│   ├── search.html               搜索结果
│   ├── login.html                登录
│   ├── register.html             注册
│   ├── profile.html              个人中心
│   ├── order.html                确认订单
│   ├── admin.html                管理后台
│   ├── ai.html                   AI 智能选演出
│   ├── css/shaoyuzimeng.css      全站样式
│   ├── js/
│   │   ├── api.js                接口层（fetch 封装、token 注入、响应适配）
│   │   ├── common.js             公共交互（Toast、返回、滚动监听、收藏、卡片渲染）
│   │   ├── index.js / list.js / detail.js / search.js
│   │   ├── auth.js               登录 / 注册（含 canvas 验证码）
│   │   ├── profile.js / order.js
│   │   ├── ai.js                 AI 智能选演出
│   │   └── admin.js              管理后台（含 canvas 图表）
│   ├── images/                   轮播图 banner1-3、海报 show1-6
│   └── icons/                    底部导航 SVG 图标
├── backend/                      后端服务
│   ├── server.js                 Express 入口（端口 8416）
│   ├── init-db.js                建库建表 + 播种测试数据
│   ├── src/                      配置、连接池、鉴权、字段映射、种子数据
│   ├── routes/                    banner / category / show / search / auth / order / admin
│   ├── syzm_interface.md         接口文档
│   ├── syzm_database.md          数据库文档（可据此重建）
│   └── .env                      数据库与 token 配置（不入库）
├── data/24002120416-SYZM.json    播种用初始数据
├── 24002120416-SYZM-prompt.md    提示词记录
├── 24002120416-SYZM-interface.md 接口文档（提交版）
├── 24002120416-SYZM-database.md  数据库文档（提交版）
├── agents.md                     项目开发规范
└── README.md                     本文件
```

## 四、页面路由

| 页面 | 文件 | 入口 |
| --- | --- | --- |
| 首页 | `index.html` | 站点入口 |
| 列表 | `list.html`（可带 `?categoryId=`、`?sort=`） | 底部「演出」、分类入口、首页「查看全部」 |
| 详情 | `detail.html?id=1` | 首页卡片、列表、搜索、同类推荐 |
| 搜索 | `search.html?kw=关键词` | 首页搜索栏 |
| 登录 | `login.html?redirect=` | 个人中心、购票拦截、后台拦截 |
| 注册 | `register.html` | 登录页「立即注册」 |
| 个人中心 | `profile.html` | 底部「我的」 |
| 确认订单 | `order.html?id=&price=&session=` | 详情页「立即购票」 |
| 后台 | `admin.html` | 管理员登录后跳转 |
| AI 选演出 | `ai.html` | 个人中心「AI 智能选演出」入口 |

## 五、如何运行

**前置条件**：Node.js 18+、MySQL 8（服务已启动）。

**1. 配置数据库连接**

在 `backend/` 下创建 `.env`（已加入 `.gitignore`，不随源码提交）：

```ini
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_NAME=syzm_damai_h5
PORT=8416
SYZM_TOKEN_SECRET=自定义的token密钥
SYZM_TOKEN_EXPIRES=604800
```

**2. 安装依赖并初始化数据库**

```bash
cd backend
npm config set registry https://registry.npmmirror.com
npm install
npm run init-db
```

`npm run init-db` 会自动建库 `syzm_damai_h5`、建 5 张 `syzm_` 前缀表，并写入不少于 8 条/表的测试数据。

**3. 启动服务**

```bash
npm start
```

**4. 访问**

浏览器打开 <http://127.0.0.1:8416/>（前后端同域，静态页与 `/api` 均由该端口提供）。

演示账号：

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | `admin` | `123456` |
| 普通用户 | `demo` | `syzm2026` |

## 六、实现要点

1. **前后端分离**：页面只负责结构与交互，所有数据经 `js/api.js` 的 `fetch('/api/...')` 获取；`syzmRequest` 统一注入 `Authorization: Bearer <token>`，并把后端 `msg` 适配为页面使用的 `message` 字段。
2. **统一响应格式**：后端所有接口返回 `{code,msg,data}`，`code=0` 成功；`401` 未登录、`1001` 密码错误、`1002` 用户名重复、`1004` 内置管理员不可删、`404` 资源不存在。
3. **数据持久化**：数据存于 MySQL，刷新、重启不丢失；后台「恢复演示数据」调用 `/api/admin/reset` 重新播种。
4. **登录态与鉴权**：登录成功返回 HMAC-SHA256 签名 token（7 天有效），存 localStorage；后台页进入时校验角色，管理接口由 `syzmRequireAdmin` 再校验一次，未登录返回 401。
5. **密码安全**：注册与改密均以 FNV-1a 32 位摘要 + 固定盐存储，不保存明文；登录页另有 canvas 图形验证码。
6. **URL 传参**：详情、订单、搜索均通过查询参数驱动，刷新后状态可还原。
7. **后台分页**：演出、分类、用户三个实体均支持关键词搜索 + 每页 5 条分页（后端 `page/size` 参数，前端统一分页条）。
8. **图表**：仪表盘柱状图（各分类演出数）与折线图（近 7 天订单量）使用 canvas 原生绘制，数据全部来自 `/api/admin/stats`，无写死。
9. **动效**：共 5 类动画（canvas 粒子、`@keyframes` 呼吸/旋转/缩放、`transition` 悬浮与吸顶）。
10. **AI 调用**：`ai.html` 调用 OpenAI 兼容的 `/chat/completions` 接口，接口地址、模型与密钥仅存于浏览器 localStorage，不写入代码；请求超时 15s，失败或无密钥时降级为本地关键词规则推荐。

## 七、已知限制与后续计划

- [ ] AI 功能需在页面内填写接口地址与 API Key 才能调用真实大模型，默认走本地规则推荐。
- [ ] 可继续补充：选座图、支付流程模拟、城市切换、演出评论。
- [ ] 演示视频与实验报告需自行补充。

## 八、免责声明

本项目为课程作业用途的界面仿写练习，页面文案、图片与品牌标识仅用于学习交流，不用于任何商业用途。
