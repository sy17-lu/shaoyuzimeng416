# shaoyuzimeng_prompt.md · AI 开发指令记录

> 每次向 AI 发出开发指令后追加记录：时间 | 提示词全文 | 大模型名称。一律追加写入，禁止覆盖已有内容。

## 2026-12-04 | 大模型：Trae

按新规范完整迁移项目，先建 backend 目录并配置 Express 和 MySQL

## 2026-12-04 | 大模型：Trae

按 1→2→3→4 的顺序继续迁移

完成情况：
- 步骤 1（前端搬进 frontend/）、步骤 2a/b（鉴权/播种）、步骤 3（字段映射）、步骤 2c（全部路由）已在上一阶段完成。
- 步骤 2d：用 Node 脚本逐条验证 36 项接口（公开接口、登录、鉴权、后台统计/CRUD、下单往返、重置），全部 PASS，确认响应形状与前端契约一致。
- 步骤 4：重写 frontend/js/api.js，删除 localStorage 数据层 syzmDb，全部改走 fetch('/api/...')；新增 syzmRequest 适配层（自动带 Bearer token、把后端 msg 映射为前端 message、网络错误兜底）；adminListOrders 做字段别名（unitPrice/quantity/totalAmount）；aiRecommend 演出数据改从 GET /api/shows 取。保留 syzmAuth/syzmHash/syzmEscape/syzmQuery/syzmLlm 及 SYZM_FAV_KEY/SYZM_HISTORY_KEY 供 common.js 使用。
- 步骤 4 验证：浏览器端到端走查用户流程（首页渲染 8 轮播+8 卡片、demo 登录、下单成功、个人中心显示订单）与后台流程（仪表盘统计+图表、演出/分类/用户列表、订单改状态持久化），全部通过。
- 步骤 5：追加本记录；新建 backend/syzm_interface.md 接口文档；确认 backend/syzm_database.md 已由 init-db 生成且完整。

## 2026-12-04 | 大模型：Trae

帮我提交到 gitee；给我提交链接；帮我把文件夹 damai-h5 提交到 GitHub

完成情况：
- Gitee：提交 `d0df818`（57 文件，+3410/−878）并推送 master，远端 HEAD 与本地一致。
- GitHub：新增 remote `github`，用 `git subtree split` 把 damai-h5 拆成独立历史，推送为新分支 `damai-h5`（`f052858`），远端 `master` 未被改动。
- 创建项目级技能 `.trae/skills/submit-github/SKILL.md`，固化「SSH 校验 → 提交 → subtree 拆分 → 推分支 → 校验」流程，并写入禁止强推 master 的红线。

## 2026-12-04 | 大模型：Trae

检查一下我的文件夹 damai-h5 里的东西是否符合这个要求（附《高级网页设计 I 三级项目实验指导书》）

完成情况：
- 逐条比对 20 项评分标准，输出现状表：10 个页面、viewport、无 CDN、内联 SVG 图标、URL 传参、JS 效果 6 项、动画 transition/animation、23 个接口、真实 MySQL、token 鉴权、canvas 图表均达标。
- 指出 3 处硬扣分项（提示词条数、README 运行步骤过时、分类/用户后台无分页）与 4 处风险项（HTML 头注释姓名缩写、响应字段 msg、LLM 密钥位置、GitHub 默认分支）。

## 2026-12-04 | 大模型：Trae

好的，先修复这三项

完成情况：
- 提示词记录：核对后主记录 14 条已满足「不少于 10 条」，本次追加第 15–19 条，覆盖前后端迁移、GitHub 发布、指导书自查与修复，保证记录与代码一致。
- README：重写为路径 A（Node + Express + MySQL）版本，更新技术栈、目录结构、运行步骤（.env / npm install / npm run init-db / npm start → 8416）、演示账号与实现要点。
- 后台分页：`GET /api/admin/categories`、`GET /api/admin/users` 增加 page/size 参数并返回 total/page/pages/list；前端 admin.html 新增两个分页容器，admin.js 抽出 `syzmRenderPager` 统一渲染，分类与用户支持搜索 + 每页 5 条分页。
