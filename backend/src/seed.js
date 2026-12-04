/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 种子数据模块：
 *   - 从 data/24002120416-SYZM.json 读取并补齐到每表 ≥ 8 条测试数据
 *   - 提供建表 SQL、清空 + 重新播种的能力
 *   - 供 init-db.js（初始化建库）与后台「恢复演示数据」接口复用
 */
const fs = require('fs');
const path = require('path');
const mysql2 = require('mysql2');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', '24002120416-SYZM.json');

/* ---------- SQL 字面量化 ---------- */
function syzm_val(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  if (typeof v === 'object') return mysql2.escape(JSON.stringify(v));
  return mysql2.escape(String(v));
}

function syzm_buildInsert(table, cols, rows) {
  const colList = cols.join(', ');
  const valList = rows.map(r => '(' + r.map(syzm_val).join(', ') + ')').join(',\n  ');
  return `INSERT INTO ${table} (${colList}) VALUES\n  ${valList};`;
}

/* ---------- 建表 / 删表 SQL（顺序：先依赖后被依赖） ---------- */
const syzm_dropSql = [
  'DROP TABLE IF EXISTS syzm_order;',
  'DROP TABLE IF EXISTS syzm_show;',
  'DROP TABLE IF EXISTS syzm_category;',
  'DROP TABLE IF EXISTS syzm_user;',
  'DROP TABLE IF EXISTS syzm_banner;',
];

const syzm_createSql = [
  `CREATE TABLE syzm_banner (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_show_id INT NOT NULL,
  syzm_img VARCHAR(255) NOT NULL,
  syzm_title VARCHAR(255) NOT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE syzm_category (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_name VARCHAR(50) NOT NULL,
  syzm_short VARCHAR(10) NOT NULL,
  syzm_color VARCHAR(20) NOT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE syzm_show (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_name VARCHAR(255) NOT NULL,
  syzm_category_id INT NOT NULL,
  syzm_city VARCHAR(50) NOT NULL,
  syzm_venue VARCHAR(255) NOT NULL,
  syzm_start_time VARCHAR(50) NOT NULL,
  syzm_duration VARCHAR(50) DEFAULT NULL,
  syzm_min_price INT NOT NULL,
  syzm_price_list JSON NOT NULL,
  syzm_poster VARCHAR(255) NOT NULL,
  syzm_status VARCHAR(20) NOT NULL,
  syzm_tags JSON NOT NULL,
  syzm_views INT NOT NULL DEFAULT 0,
  syzm_sessions JSON NOT NULL,
  syzm_desc TEXT,
  syzm_notice TEXT,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE syzm_user (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_username VARCHAR(50) NOT NULL,
  syzm_nickname VARCHAR(50) DEFAULT NULL,
  syzm_phone VARCHAR(20) DEFAULT NULL,
  syzm_role VARCHAR(20) NOT NULL DEFAULT 'user',
  syzm_password_hash VARCHAR(64) NOT NULL,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id),
  UNIQUE KEY uk_syzm_username (syzm_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
  `CREATE TABLE syzm_order (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_order_no VARCHAR(50) NOT NULL,
  syzm_show_id INT NOT NULL,
  syzm_show_name VARCHAR(255) NOT NULL,
  syzm_username VARCHAR(50) NOT NULL,
  syzm_price INT NOT NULL,
  syzm_qty INT NOT NULL,
  syzm_amount INT NOT NULL,
  syzm_status VARCHAR(20) NOT NULL,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id),
  UNIQUE KEY uk_syzm_order_no (syzm_order_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,
];

/* ---------- 准备数据：迁移 JSON + 补齐到每表 ≥ 8 条 ---------- */
function syzm_prepareData() {
  const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const d = raw.data;

  let banners = d.banners.map(b => ({ ...b }));
  let categories = d.categories.map(c => ({ ...c }));
  const shows = d.shows.map(s => ({ ...s }));
  let users = d.users.map(u => ({ ...u }));
  const orders = d.orders.map(o => ({ ...o }));

  categories = categories.concat([
    { id: 6, name: '脱口秀', short: '口', color: '#eb2f96' },
    { id: 7, name: '音乐会', short: '音', color: '#52c41a' },
    { id: 8, name: '亲子', short: '亲', color: '#fadb14' },
  ]);

  const HASH_123456 = 'edd8c40a';
  const extraUsers = [
    { id: 3, username: 'zhangsan', nickname: '张三', phone: '13800000003', role: 'user', passwordHash: HASH_123456, createdAt: '2026-11-06' },
    { id: 4, username: 'lisi', nickname: '李四', phone: '13800000004', role: 'user', passwordHash: HASH_123456, createdAt: '2026-11-07' },
    { id: 5, username: 'wangwu', nickname: '王五', phone: '13800000005', role: 'user', passwordHash: HASH_123456, createdAt: '2026-11-08' },
    { id: 6, username: 'zhaoliu', nickname: '赵六', phone: '13800000006', role: 'user', passwordHash: HASH_123456, createdAt: '2026-11-09' },
    { id: 7, username: 'sunqi', nickname: '孙七', phone: '13800000007', role: 'user', passwordHash: HASH_123456, createdAt: '2026-11-10' },
    { id: 8, username: 'zhouba', nickname: '周八', phone: '13800000008', role: 'user', passwordHash: HASH_123456, createdAt: '2026-11-11' },
  ];
  users = users.concat(extraUsers);

  for (const sid of [4, 5, 6, 7, 8]) {
    const s = shows.find(x => x.id === sid);
    if (s) {
      banners.push({ id: banners.length + 1, showId: s.id, img: `images/show${s.id}.png`, title: s.name });
    }
  }

  return { banners, categories, shows, users, orders };
}

/* ---------- 生成各表 INSERT 语句 ---------- */
function syzm_insertSqlList(data) {
  const list = [];
  list.push(syzm_buildInsert('syzm_banner',
    ['syzm_id', 'syzm_show_id', 'syzm_img', 'syzm_title'],
    data.banners.map(b => [b.id, b.showId, b.img, b.title])));
  list.push(syzm_buildInsert('syzm_category',
    ['syzm_id', 'syzm_name', 'syzm_short', 'syzm_color'],
    data.categories.map(c => [c.id, c.name, c.short, c.color])));
  list.push(syzm_buildInsert('syzm_show',
    ['syzm_id', 'syzm_name', 'syzm_category_id', 'syzm_city', 'syzm_venue', 'syzm_start_time',
      'syzm_duration', 'syzm_min_price', 'syzm_price_list', 'syzm_poster', 'syzm_status',
      'syzm_tags', 'syzm_views', 'syzm_sessions', 'syzm_desc', 'syzm_notice', 'syzm_created_at'],
    data.shows.map(s => [s.id, s.name, s.categoryId, s.city, s.venue, s.startTime,
      s.duration, s.minPrice, s.priceList, s.poster, s.status, s.tags, s.views,
      s.sessions, s.desc, s.notice, s.createdAt])));
  list.push(syzm_buildInsert('syzm_user',
    ['syzm_id', 'syzm_username', 'syzm_nickname', 'syzm_phone', 'syzm_role', 'syzm_password_hash', 'syzm_created_at'],
    data.users.map(u => [u.id, u.username, u.nickname, u.phone, u.role, u.passwordHash, u.createdAt])));
  list.push(syzm_buildInsert('syzm_order',
    ['syzm_id', 'syzm_order_no', 'syzm_show_id', 'syzm_show_name', 'syzm_username',
      'syzm_price', 'syzm_qty', 'syzm_amount', 'syzm_status', 'syzm_created_at'],
    data.orders.map(o => [o.id, o.orderNo, o.showId, o.showName, o.username,
      o.price, o.qty, o.amount, o.status, o.createdAt])));
  return list;
}

/* ---------- 清空全部表（按依赖顺序） ---------- */
const syzm_clearSql = [
  'DELETE FROM syzm_order;',
  'DELETE FROM syzm_show;',
  'DELETE FROM syzm_category;',
  'DELETE FROM syzm_user;',
  'DELETE FROM syzm_banner;',
];

/**
 * 清空并重新播种全部表（供后台「恢复演示数据」调用）
 * @param {object} pool mysql2 连接池
 */
async function syzm_seedAll(pool) {
  const data = syzm_prepareData();
  const inserts = syzm_insertSqlList(data);
  for (const sql of syzm_clearSql) await pool.query(sql);
  for (const sql of inserts) await pool.query(sql);
  return data;
}

module.exports = {
  syzm_dropSql,
  syzm_createSql,
  syzm_clearSql,
  syzm_prepareData,
  syzm_insertSqlList,
  syzm_seedAll,
};
