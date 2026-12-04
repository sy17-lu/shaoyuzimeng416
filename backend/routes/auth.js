/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 路由：认证
 *   POST /api/auth/login    { username, password } → { token, user }
 *   POST /api/auth/register { username, password, nickname, phone } → { id, username }
 */
const express = require('express');
const router = express.Router();
const { syzm_query } = require('../src/db');
const { syzm_mapUser } = require('../src/mapper');
const { syzmHash, syzmSignToken } = require('../src/auth');

const USERNAME_RE = /^[A-Za-z0-9_]{4,16}$/;

/** 登录 */
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.syzm_fail('请输入用户名和密码', 1005);
    }
    const rows = await syzm_query('SELECT * FROM syzm_user WHERE syzm_username = ?', [username]);
    if (!rows.length || rows[0].syzm_password_hash !== syzmHash(password)) {
      return res.syzm_fail('用户名或密码错误', 1001);
    }
    const user = syzm_mapUser(rows[0]);
    const token = syzmSignToken(user);
    res.syzm_ok({ token, user }, '登录成功');
  } catch (err) {
    next(err);
  }
});

/** 注册 */
router.post('/register', async (req, res, next) => {
  try {
    const { username, password, nickname, phone } = req.body || {};
    if (!USERNAME_RE.test(String(username || ''))) {
      return res.syzm_fail('用户名须为 4-16 位字母、数字或下划线', 1005);
    }
    if (!password || String(password).length < 6) {
      return res.syzm_fail('密码至少 6 位', 1005);
    }
    const exist = await syzm_query('SELECT syzm_id FROM syzm_user WHERE syzm_username = ?', [username]);
    if (exist.length) {
      return res.syzm_fail('用户名已被注册', 1002);
    }
    const createdAt = new Date().toISOString().slice(0, 10);
    const result = await syzm_query(
      `INSERT INTO syzm_user (syzm_username, syzm_nickname, syzm_phone, syzm_role, syzm_password_hash, syzm_created_at)
       VALUES (?, ?, ?, 'user', ?, ?)`,
      [username, nickname || username, phone || '', syzmHash(password), createdAt]
    );
    res.syzm_ok({ id: result.insertId, username }, '注册成功');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
