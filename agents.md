# agents.md · 项目开发规范

> 本文件定义本项目的目录、命名、编码与协作约定，供协作者（含 AI 助手）在修改代码前阅读并遵守。

## 1. 项目定位

- 项目名称：大麦网移动端仿站（课程三级项目）
- 技术路线：纯静态 + 本地 JSON（路径 C），不使用框架、不使用构建工具
- 浏览器环境：移动端优先，页面宽度以 420px 为上限
- 数据来源：`data/24002120416-SYZM.json` 首次加载时播种到 `localStorage`，之后所有读写都走本地存储

## 2. 目录约定

```
css/      样式文件，只允许一个全站样式 shaoyuzimeng.css（按模块分节，见文件内注释）
js/       脚本，api.js（接口层）、common.js（公共交互）、其余为页面脚本
data/     Mock 数据，文件名统一小写
images/   位图资源，命名 banner{n}.png / show{n}.png，禁止空格与中文
icons/    矢量图标，命名小写英文单词
*.html    页面，命名小写英文，统一放在根目录
```

禁止新增以下内容：`node_modules`、构建产物、第三方 CDN 引用、压缩包、临时调试文件。

## 3. 命名规范

| 类型 | 规则 | 示例 |
| --- | --- | --- |
| 页面文件 | 小写英文单词，语义化 | `index.html`、`list.html`、`detail.html` |
| 类名 | 统一 `syzm-` 前缀 + BEM 风格 | `syzm-card`、`syzm-card__poster`、`syzm-card__body` |
| 状态类 | `is-` 前缀 | `is-active`、`is-open`、`is-show` |
| JS 变量 / 函数 | 模块级统一 `syzm` 前缀 + 小驼峰 | `syzmApi`、`syzmAuth`、`syzmShowCardHtml` |
| 接口方法 | `syzmApi.动词 + 名词` | `getShows`、`getShowDetail`、`adminSaveShow` |
| 数据字段 | 小驼峰，与 `24002120416-SYZM.json` 保持一致 | `categoryId`、`minPrice`、`startTime` |
| CSS 变量 | `--syzm-` 前缀 | `--syzm-primary`、`--syzm-nav-h` |

## 4. 页面结构约定

每个页面必须包含三部分，且结构清晰可读：

```html
<body>
<div class="syzm-app">
    <header class="syzm-topbar 或 syzm-pagehead">页头</header>
    <main class="syzm-main">主体</main>
    <nav class="syzm-tabbar">页脚（底部导航）</nav>
</div>
<script src="js/api.js"></script>
<script src="js/common.js"></script>
<script src="js/页面名.js"></script>
</body>
```

- 每个文件顶部保留注释：`文件 / 页面 / 作者 / 学号 / 时间`
- 页面脚本顺序固定：`api.js` → `common.js` → 页面脚本，后两者依赖前者定义的常量
- 渲染数据必须使用 `syzmEscape()` 转义，禁止直接拼接未转义的字符串

## 5. 接口约定

- 所有接口返回统一结构：`{ code, message, data }`，`code === 0` 表示成功
- 失败码：`401` 未登录 / `404` 资源不存在 / `1001` 账号密码错误 / `1002` 用户名重复 / `1003` 分类被占用 / `1004` 受保护账号
- 所有后台接口内部先校验 `syzmAuth.isAdmin()`，页面级用 `syzmAuth.guard(true)` 拦截
- 新增接口必须同时写入 `interface.md`

## 6. 样式约定

- 颜色、圆角、阴影统一使用 `:root` 中的 CSS 变量，禁止在业务样式里写死十六进制色值（数据驱动的色值除外）
- 新增模块追加到 `css/shaoyuzimeng.css` 对应分节，并保留分节序号注释
- 动画优先使用 `transition`；需要循环动画时使用 `@keyframes`，命名 `syzm-*`
- 所有动画需考虑低性能设备，循环动画不得持续触发重排

## 7. 提交约定

- 提交信息格式：`类型: 说明`，类型取 `feat` / `fix` / `style` / `docs` / `refactor`
- 一次提交只做一类改动，禁止把多个功能混在一次提交
- 提交前自检：控制台无报错、页面资源无 404、移动端视图无横向滚动

## 8. 本地运行

```bash
# 因使用 fetch 读取 data/24002120416-SYZM.json，必须通过 HTTP 访问
python -m http.server 8123
# 浏览器打开 http://127.0.0.1:8123/index.html
```

演示账号：`admin / 123456`（管理员）、`demo / syzm2026`（普通用户）。
