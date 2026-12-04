/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 路由：订单（需登录）
 *   GET  /api/orders            当前用户的订单列表
 *   POST /api/orders            下单 { showId, price, qty } → 订单对象
 */
const express = require('express');
const router = express.Router();
const { syzm_query } = require('../src/db');
const { syzm_mapOrder, syzm_mapOrders } = require('../src/mapper');
const { syzmRequireAuth } = require('../src/auth');

router.use(syzmRequireAuth);

/** 生成订单号：DM + yyyyMMddHHmmss + 3 位随机数 */
function syzm_genOrderNo() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const ts = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  return `DM${ts}${Math.floor(100 + Math.random() * 900)}`;
}

/** 当前用户订单列表 */
router.get('/', async (req, res, next) => {
  try {
    const rows = await syzm_query(
      'SELECT * FROM syzm_order WHERE syzm_username = ? ORDER BY syzm_id DESC',
      [req.syzmUser.username]
    );
    res.syzm_ok(syzm_mapOrders(rows));
  } catch (err) {
    next(err);
  }
});

/** 下单 */
router.post('/', async (req, res, next) => {
  try {
    const { showId, price, qty } = req.body || {};
    const sid = Number(showId);
    const buyPrice = Number(price);
    const buyQty = Number(qty) || 1;
    if (!sid || !buyPrice || buyQty < 1) {
      return res.syzm_fail('下单参数不完整', 1005);
    }
    const showRows = await syzm_query('SELECT * FROM syzm_show WHERE syzm_id = ?', [sid]);
    if (!showRows.length) {
      return res.syzm_fail('演出不存在或已下架', 404);
    }
    const show = showRows[0];
    const priceList = Array.isArray(show.syzm_price_list) ? show.syzm_price_list : [];
    if (!priceList.includes(buyPrice)) {
      return res.syzm_fail('票价无效', 1005);
    }
    const amount = buyPrice * buyQty;
    const orderNo = syzm_genOrderNo();
    const createdAt = new Date().toISOString().slice(0, 10);
    const result = await syzm_query(
      `INSERT INTO syzm_order
        (syzm_order_no, syzm_show_id, syzm_show_name, syzm_username, syzm_price, syzm_qty, syzm_amount, syzm_status, syzm_created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, '已支付', ?)`,
      [orderNo, sid, show.syzm_name, req.syzmUser.username, buyPrice, buyQty, amount, createdAt]
    );
    const orderRows = await syzm_query('SELECT * FROM syzm_order WHERE syzm_id = ?', [result.insertId]);
    res.syzm_ok(syzm_mapOrder(orderRows[0]), '下单成功');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
