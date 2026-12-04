/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 数据库初始化脚本（幂等，可重复运行）：
 *   1. 建库 syzm_damai_h5
 *   2. 重建 5 张 syzm_ 表（DROP IF EXISTS + CREATE）—— SQL 来自 src/seed.js
 *   3. 播种测试数据（每表 ≥ 8 条）—— 数据来自 src/seed.js
 *   4. 把本次执行的全部 SQL 追加写入 backend/syzm_database.md
 * 运行：node init-db.js  （或 npm run init-db）
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { syzm_pool } = require('./src/db');
const seed = require('./src/seed');

const DB_NAME = process.env.DB_NAME || 'syzm_damai_h5';
const syzm_sqlLog = [];
const syzm_log = (sql) => syzm_sqlLog.push(sql);

// 建库（用不指定 database 的临时连接）
async function syzm_createDatabase() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });
  const sql = `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;
  await conn.query(sql);
  syzm_log('-- 创建数据库');
  syzm_log(sql + ';');
  await conn.end();
}

// 把 SQL 日志追加写入 syzm_database.md（一律追加，禁止覆盖）
function syzm_writeMd() {
  const mdPath = path.join(__dirname, 'syzm_database.md');
  if (!fs.existsSync(mdPath)) {
    fs.writeFileSync(mdPath,
      '# syzm_database.md · 数据库变更记录\n\n' +
      '> 按执行顺序追加所有建库/建表/改表/插数据 SQL，仅凭此文件即可在新机器上完整重建数据库。\n' +
      '> 一律追加写入，禁止覆盖已有内容。\n\n',
      'utf8');
  }
  const today = new Date().toISOString().slice(0, 10);
  const section =
    `\n## 初始化数据库（${today}）\n\n` +
    '```sql\n' + syzm_sqlLog.join('\n\n') + '\n```\n';
  fs.appendFileSync(mdPath, section, 'utf8');
  console.log('[init-db] SQL 已追加写入 syzm_database.md');
}

async function main() {
  console.log('[init-db] 开始初始化数据库:', DB_NAME);
  await syzm_createDatabase();

  // 删表 + 建表
  for (const sql of [...seed.syzm_dropSql, ...seed.syzm_createSql]) {
    syzm_log(sql);
    await syzm_pool.query(sql);
  }
  console.log('[init-db] 建表完成');

  // 播种
  const data = seed.syzm_prepareData();
  const inserts = seed.syzm_insertSqlList(data);
  for (const sql of inserts) {
    syzm_log(sql);
    await syzm_pool.query(sql);
  }
  console.log(`[init-db] 播种完成：banner=${data.banners.length} category=${data.categories.length} show=${data.shows.length} user=${data.users.length} order=${data.orders.length}`);

  syzm_writeMd();
  await syzm_pool.end();
  console.log('[init-db] 全部完成');
  process.exit(0);
}

main().catch(err => {
  console.error('[init-db] 失败:', err.message);
  process.exit(1);
});
