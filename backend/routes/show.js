/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 路由：演出
 *   GET /api/shows?page=&size=&categoryId=&sort=   分页列表
 *   GET /api/shows/:id                              详情（含分类名 + 相关推荐）
 */
const express = require('express');
const router = express.Router();
const { syzm_query } = require('../src/db');
const { syzm_mapShow, syzm_mapShows, syzm_mapCategory } = require('../src/mapper');

/** 演出分页列表 */
router.get('/', async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const size = Number(req.query.size) || 6;
    const categoryId = Number(req.query.categoryId) || 0;
    const sort = req.query.sort || 'hot';

    const rows = await syzm_query('SELECT * FROM syzm_show ORDER BY syzm_id ASC');
    let list = syzm_mapShows(rows);

    if (categoryId > 0) {
      list = list.filter(s => s.categoryId === categoryId);
    }
    if (sort === 'price') {
      list.sort((a, b) => a.minPrice - b.minPrice);
    } else if (sort === 'time') {
      list.sort((a, b) => a.startTime.localeCompare(b.startTime));
    } else {
      list.sort((a, b) => b.views - a.views);
    }

    const total = list.length;
    const start = (page - 1) * size;
    res.syzm_ok({
      total,
      page,
      size,
      pages: Math.max(1, Math.ceil(total / size)),
      list: list.slice(start, start + size),
    });
  } catch (err) {
    next(err);
  }
});

/** 演出详情 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const rows = await syzm_query('SELECT * FROM syzm_show WHERE syzm_id = ?', [id]);
    if (!rows.length) {
      return res.syzm_fail('演出不存在或已下架', 404);
    }
    const show = syzm_mapShow(rows[0]);

    const catRows = await syzm_query('SELECT * FROM syzm_category WHERE syzm_id = ?', [show.categoryId]);
    const categoryName = catRows.length ? syzm_mapCategory(catRows[0]).name : '其他';

    const relRows = await syzm_query(
      'SELECT * FROM syzm_show WHERE syzm_category_id = ? AND syzm_id <> ? ORDER BY syzm_id ASC LIMIT 2',
      [show.categoryId, id]
    );
    const related = syzm_mapShows(relRows);

    res.syzm_ok({ show, categoryName, related });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
