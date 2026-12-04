/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 路由：管理后台（全部需管理员权限 syzmRequireAdmin）
 *   GET    /api/admin/stats                       仪表盘统计
 *   GET    /api/admin/shows?page=&size=&kw=       演出分页
 *   POST   /api/admin/shows   { data }            演出新增 / 编辑（data.id 存在则更新）
 *   DELETE /api/admin/shows/:id                   演出删除
 *   GET    /api/admin/categories?kw=              分类列表（含 showCount）
 *   POST   /api/admin/categories { data }         分类新增 / 编辑
 *   DELETE /api/admin/categories/:id              分类删除
 *   GET    /api/admin/users?kw=                   用户列表
 *   POST   /api/admin/users  { data }             用户新增 / 编辑
 *   DELETE /api/admin/users/:id                   用户删除
 *   GET    /api/admin/orders?kw=                  订单列表（倒序）
 *   PUT    /api/admin/orders/:id/status { status } 修改订单状态
 *   POST   /api/admin/reset                       恢复演示数据
 */
const express = require('express');
const router = express.Router();
const { syzm_query, syzm_pool } = require('../src/db');
const { syzm_mapShow, syzm_mapShows, syzm_mapCategory, syzm_mapCategories, syzm_mapUser, syzm_mapUsers, syzm_mapOrders } = require('../src/mapper');
const { syzmRequireAdmin, syzmHash } = require('../src/auth');
const seed = require('../src/seed');

router.use(syzmRequireAdmin);

const j = (v) => JSON.stringify(v);

/* ==================== 仪表盘统计 ==================== */
router.get('/stats', async (req, res, next) => {
  try {
    const [shows, categories, users, orders] = await Promise.all([
      syzm_query('SELECT * FROM syzm_show'),
      syzm_query('SELECT * FROM syzm_category'),
      syzm_query('SELECT * FROM syzm_user'),
      syzm_query('SELECT * FROM syzm_order'),
    ]);
    const showList = syzm_mapShows(shows);
    const orderList = syzm_mapOrders(orders);

    const categoryStats = syzm_mapCategories(categories).map(c => ({
      name: c.name,
      count: showList.filter(s => s.categoryId === c.id).length,
    }));

    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      const key = day.toISOString().slice(0, 10);
      const dayOrders = orderList.filter(o => o.createdAt === key);
      trend.push({
        date: key.slice(5),
        count: dayOrders.length,
        amount: dayOrders.reduce((sum, o) => sum + (o.amount || 0), 0),
      });
    }

    res.syzm_ok({
      totals: {
        shows: showList.length,
        categories: categories.length,
        users: users.length,
        orders: orderList.length,
        amount: orderList.reduce((sum, o) => sum + (o.amount || 0), 0),
      },
      categoryStats,
      trend,
    });
  } catch (err) { next(err); }
});

/* ==================== 演出 CRUD ==================== */
router.get('/shows', async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const size = Number(req.query.size) || 5;
    const kw = String(req.query.kw || '').trim().toLowerCase();
    const rows = await syzm_query('SELECT * FROM syzm_show ORDER BY syzm_id ASC');
    const matched = syzm_mapShows(rows).filter(s => !kw || s.name.toLowerCase().indexOf(kw) > -1);
    res.syzm_ok({
      total: matched.length,
      page,
      pages: Math.max(1, Math.ceil(matched.length / size)),
      list: matched.slice((page - 1) * size, page * size),
    });
  } catch (err) { next(err); }
});

router.post('/shows', async (req, res, next) => {
  try {
    const data = (req.body && req.body.data) || {};
    if (data.id) {
      // 编辑：只更新表单提交的字段
      const exist = await syzm_query('SELECT syzm_id FROM syzm_show WHERE syzm_id = ?', [Number(data.id)]);
      if (!exist.length) return res.syzm_fail('演出不存在', 404);
      await syzm_query(
        `UPDATE syzm_show SET syzm_name=?, syzm_category_id=?, syzm_city=?, syzm_venue=?, syzm_start_time=?, syzm_min_price=?, syzm_status=? WHERE syzm_id=?`,
        [data.name, Number(data.categoryId), data.city || '大连', data.venue, data.startTime, Number(data.minPrice), data.status || '售票中', Number(data.id)]
      );
    } else {
      // 新增：复刻旧默认值
      const maxRow = await syzm_query('SELECT MAX(syzm_id) AS m FROM syzm_show');
      const nextId = (maxRow[0].m || 0) + 1;
      const today = new Date().toISOString().slice(0, 10);
      const merged = Object.assign({
        poster: 'images/show1.png',
        status: '售票中',
        tags: ['新上架'],
        views: 0,
        sessions: [data.startTime],
        priceList: [Number(data.minPrice) || 100],
        duration: '约120分钟',
        desc: '暂无演出介绍',
        notice: '请以现场公告为准',
        createdAt: today,
      }, data, { id: nextId });
      await syzm_query(
        `INSERT INTO syzm_show (syzm_id, syzm_name, syzm_category_id, syzm_city, syzm_venue, syzm_start_time, syzm_duration, syzm_min_price, syzm_price_list, syzm_poster, syzm_status, syzm_tags, syzm_views, syzm_sessions, syzm_desc, syzm_notice, syzm_created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [nextId, merged.name, Number(merged.categoryId), merged.city || '大连', merged.venue, merged.startTime,
          merged.duration, Number(merged.minPrice), j(merged.priceList), merged.poster, merged.status,
          j(merged.tags), Number(merged.views) || 0, j(merged.sessions), merged.desc, merged.notice, merged.createdAt]
      );
    }
    res.syzm_ok(null, '保存成功');
  } catch (err) { next(err); }
});

router.delete('/shows/:id', async (req, res, next) => {
  try {
    await syzm_query('DELETE FROM syzm_show WHERE syzm_id = ?', [Number(req.params.id)]);
    res.syzm_ok(null, '删除成功');
  } catch (err) { next(err); }
});

/* ==================== 分类 CRUD ==================== */
router.get('/categories', async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const size = Number(req.query.size) || 5;
    const kw = String(req.query.kw || '').trim();
    const [catRows, showRows] = await Promise.all([
      syzm_query('SELECT * FROM syzm_category ORDER BY syzm_id ASC'),
      syzm_query('SELECT * FROM syzm_show'),
    ]);
    const shows = syzm_mapShows(showRows);
    const matched = syzm_mapCategories(catRows)
      .filter(c => !kw || c.name.indexOf(kw) > -1)
      .map(c => Object.assign({}, c, { showCount: shows.filter(s => s.categoryId === c.id).length }));
    res.syzm_ok({
      total: matched.length,
      page,
      pages: Math.max(1, Math.ceil(matched.length / size)),
      list: matched.slice((page - 1) * size, page * size),
    });
  } catch (err) { next(err); }
});

router.post('/categories', async (req, res, next) => {
  try {
    const data = (req.body && req.body.data) || {};
    const name = String(data.name || '').trim();
    if (!name) return res.syzm_fail('分类名称不能为空', 1005);
    if (data.id) {
      const exist = await syzm_query('SELECT syzm_id FROM syzm_category WHERE syzm_id = ?', [Number(data.id)]);
      if (!exist.length) return res.syzm_fail('分类不存在', 404);
      await syzm_query('UPDATE syzm_category SET syzm_name=?, syzm_short=?, syzm_color=? WHERE syzm_id=?',
        [name, String(data.short || name).slice(0, 1), data.color || '#ff4d4f', Number(data.id)]);
    } else {
      const maxRow = await syzm_query('SELECT MAX(syzm_id) AS m FROM syzm_category');
      const nextId = (maxRow[0].m || 0) + 1;
      await syzm_query('INSERT INTO syzm_category (syzm_id, syzm_name, syzm_short, syzm_color) VALUES (?,?,?,?)',
        [nextId, name, String(data.short || name).slice(0, 1), data.color || '#ff4d4f']);
    }
    res.syzm_ok(null, '保存成功');
  } catch (err) { next(err); }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const used = await syzm_query('SELECT syzm_id FROM syzm_show WHERE syzm_category_id = ? LIMIT 1', [id]);
    if (used.length) return res.syzm_fail('该分类下仍有演出，无法删除', 1003);
    await syzm_query('DELETE FROM syzm_category WHERE syzm_id = ?', [id]);
    res.syzm_ok(null, '删除成功');
  } catch (err) { next(err); }
});

/* ==================== 用户 CRUD ==================== */
const USERNAME_RE = /^\w{4,16}$/;

router.get('/users', async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const size = Number(req.query.size) || 5;
    const kw = String(req.query.kw || '').trim().toLowerCase();
    const rows = await syzm_query('SELECT * FROM syzm_user ORDER BY syzm_id ASC');
    const matched = syzm_mapUsers(rows).filter(u => !kw || u.username.toLowerCase().indexOf(kw) > -1);
    res.syzm_ok({
      total: matched.length,
      page,
      pages: Math.max(1, Math.ceil(matched.length / size)),
      list: matched.slice((page - 1) * size, page * size),
    });
  } catch (err) { next(err); }
});

router.post('/users', async (req, res, next) => {
  try {
    const data = (req.body && req.body.data) || {};
    const username = String(data.username || '').trim();
    if (!USERNAME_RE.test(username)) return res.syzm_fail('用户名需为 4-16 位字母、数字或下划线', 1005);
    const dup = await syzm_query('SELECT syzm_id FROM syzm_user WHERE syzm_username = ? AND syzm_id <> ?', [username, Number(data.id || 0)]);
    if (dup.length) return res.syzm_fail('该用户名已被注册', 1002);

    if (data.id) {
      const exist = await syzm_query('SELECT syzm_id FROM syzm_user WHERE syzm_id = ?', [Number(data.id)]);
      if (!exist.length) return res.syzm_fail('用户不存在', 404);
      const sets = ['syzm_username=?', 'syzm_nickname=?', 'syzm_phone=?', 'syzm_role=?'];
      const vals = [username, data.nickname || username, data.phone || '', data.role === 'admin' ? 'admin' : 'user'];
      if (data.password) { sets.push('syzm_password_hash=?'); vals.push(syzmHash(data.password)); }
      vals.push(Number(data.id));
      await syzm_query(`UPDATE syzm_user SET ${sets.join(',')} WHERE syzm_id=?`, vals);
    } else {
      if (!data.password || String(data.password).length < 6) return res.syzm_fail('新用户密码不得少于 6 位', 1005);
      const maxRow = await syzm_query('SELECT MAX(syzm_id) AS m FROM syzm_user');
      const nextId = (maxRow[0].m || 0) + 1;
      await syzm_query(
        `INSERT INTO syzm_user (syzm_id, syzm_username, syzm_nickname, syzm_phone, syzm_role, syzm_password_hash, syzm_created_at) VALUES (?,?,?,?,?,?,?)`,
        [nextId, username, data.nickname || username, data.phone || '', data.role === 'admin' ? 'admin' : 'user', syzmHash(data.password), new Date().toISOString().slice(0, 10)]
      );
    }
    res.syzm_ok(null, '保存成功');
  } catch (err) { next(err); }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (id === 1) return res.syzm_fail('默认管理员账号不可删除', 1004);
    await syzm_query('DELETE FROM syzm_user WHERE syzm_id = ?', [id]);
    res.syzm_ok(null, '删除成功');
  } catch (err) { next(err); }
});

/* ==================== 订单管理 ==================== */
router.get('/orders', async (req, res, next) => {
  try {
    const kw = String(req.query.kw || '').trim().toLowerCase();
    const rows = await syzm_query('SELECT * FROM syzm_order ORDER BY syzm_id ASC');
    const list = syzm_mapOrders(rows)
      .filter(o => !kw || o.orderNo.toLowerCase().indexOf(kw) > -1 || o.showName.toLowerCase().indexOf(kw) > -1 || o.username.toLowerCase().indexOf(kw) > -1)
      .reverse();
    res.syzm_ok({ list });
  } catch (err) { next(err); }
});

router.put('/orders/:id/status', async (req, res, next) => {
  try {
    const allowed = ['待付款', '已支付', '已完成', '已取消'];
    const status = String((req.body && req.body.status) || '');
    if (allowed.indexOf(status) < 0) return res.syzm_fail('非法的订单状态', 1005);
    const exist = await syzm_query('SELECT syzm_id FROM syzm_order WHERE syzm_id = ?', [Number(req.params.id)]);
    if (!exist.length) return res.syzm_fail('订单不存在', 404);
    await syzm_query('UPDATE syzm_order SET syzm_status = ? WHERE syzm_id = ?', [status, Number(req.params.id)]);
    res.syzm_ok(null, '订单状态已更新');
  } catch (err) { next(err); }
});

/* ==================== 恢复演示数据 ==================== */
router.post('/reset', async (req, res, next) => {
  try {
    await seed.syzm_seedAll(syzm_pool);
    res.syzm_ok(null, '演示数据已恢复');
  } catch (err) { next(err); }
});

module.exports = router;
