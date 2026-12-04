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
