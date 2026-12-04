/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * MySQL 连接池（mysql2/promise），所有数据库访问统一走此处
 */
const mysql = require('mysql2/promise');
const syzm_config = require('./config');

// 创建连接池（连接到 syzm_config.db.database 指定的库）
const syzm_pool = mysql.createPool(syzm_config.db);

/**
 * 执行预编译 SQL，返回结果行数组
 * @param {string} sql  带 ? 占位符的 SQL
 * @param {Array}  params 占位符参数
 * @returns {Promise<Array>} 结果行
 */
async function syzm_query(sql, params) {
  const [rows] = await syzm_pool.execute(sql, params || []);
  return rows;
}

module.exports = { syzm_pool, syzm_query };
