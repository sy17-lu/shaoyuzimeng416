/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 路由：分类  GET /api/categories
 */
const express = require('express');
const router = express.Router();
const { syzm_query } = require('../src/db');
const { syzm_mapCategories } = require('../src/mapper');

router.get('/', async (req, res, next) => {
  try {
    const rows = await syzm_query('SELECT * FROM syzm_category ORDER BY syzm_id ASC');
    res.syzm_ok(syzm_mapCategories(rows));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
