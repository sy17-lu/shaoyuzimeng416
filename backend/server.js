/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * Express 后端入口：
 *   - 端口固定 8416（AGENTS.md 约定）
 *   - cors 中间件开放全部跨域（仅用于课程作业）
 *   - express.static 托管 ../frontend 静态资源
 *   - 统一 JSON 响应格式：{ "code": 0, "msg": "...", "data": {...} }，code=0 成功
 * 运行：node server.js  （或 npm start）
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
const syzm_config = require('./src/config');
const { syzmAuth } = require('./src/auth');
const syzm_bannerRouter = require('./routes/banner');
const syzm_categoryRouter = require('./routes/category');
const syzm_showRouter = require('./routes/show');
const syzm_searchRouter = require('./routes/search');
const syzm_authRouter = require('./routes/auth');
const syzm_orderRouter = require('./routes/order');
const syzm_adminRouter = require('./routes/admin');

const app = express();

// 开放全部跨域访问（课程作业用）
app.use(cors());
// 解析 application/json 请求体
app.use(express.json());

// 统一响应辅助：挂载到 res，所有路由可用 res.syzm_ok / res.syzm_fail
app.use((req, res, next) => {
  res.syzm_ok = (data, msg = 'ok') =>
    res.json({ code: 0, msg, data: data === undefined ? null : data });
  res.syzm_fail = (msg, code = 1) =>
    res.json({ code, msg, data: null });
  next();
});

// 解析每个请求的 token（若有），挂载 req.syzmUser；不拦截，权限由各路由中间件控制
app.use(syzmAuth);

// 托管前端静态资源目录（前端迁移到 frontend/ 后生效）
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ==================== 接口（统一 /api 前缀）====================

// 健康检查
app.get('/api/health', (req, res) => {
  res.syzm_ok(
    { service: 'damai-h5-backend', port: syzm_config.port, time: new Date().toISOString() },
    'ok'
  );
});

// 路由挂载（统一 /api 前缀）
app.use('/api/banners', syzm_bannerRouter);
app.use('/api/categories', syzm_categoryRouter);
app.use('/api/shows', syzm_showRouter);
app.use('/api/search', syzm_searchRouter);
app.use('/api/auth', syzm_authRouter);
app.use('/api/orders', syzm_orderRouter);
app.use('/api/admin', syzm_adminRouter);

// 未匹配的 /api/ 路由 → 统一 404
app.use('/api', (req, res) => {
  res.syzm_fail(`接口不存在: ${req.method} ${req.path}`, 404);
});

// 全局错误处理
app.use((err, req, res, next) => {
  console.error('[server] error:', err.message);
  res.syzm_fail(err.message || '服务器内部错误', 500);
});

app.listen(syzm_config.port, () => {
  console.log(`[server] 大麦后台后端已启动: http://127.0.0.1:${syzm_config.port}`);
});
