/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 路由：关键词搜索  GET /api/search?kw=&page=&size=
 * 匹配：演出名称 / 城市 / 场馆 / 介绍 / 标签
 */
const express = require('express');
const router = express.Router();
const { syzm_query } = require('../src/db');
const { syzm_mapShows } = require('../src/mapper');

router.get('/', async (req, res, next) => {
  try {
    const keyword = String(req.query.kw || '');
    const page = Number(req.query.page) || 1;
    const size = Number(req.query.size) || 6;
    const kw = keyword.trim().toLowerCase();

    const rows = await syzm_query('SELECT * FROM syzm_show ORDER BY syzm_id ASC');
    const all = syzm_mapShows(rows);
    const matched = all.filter(item => {
      if (!kw) return true;
      const text = [item.name, item.city, item.venue, item.desc, (item.tags || []).join('')].join(' ').toLowerCase();
      return text.indexOf(kw) > -1;
    });

    const total = matched.length;
    res.syzm_ok({
      keyword,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / size)),
      list: matched.slice((page - 1) * size, page * size),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
