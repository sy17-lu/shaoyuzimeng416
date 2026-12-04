/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 配置加载：从 backend/.env 读取数据库凭据与服务端口
 * 注意：数据库密码仅存在于 .env，不写入代码、不入库（.env 已加入 .gitignore）
 */
require('dotenv').config();

const syzm_config = {
  // 后端服务端口，固定为 8416（AGENTS.md 约定）
  port: parseInt(process.env.PORT, 10) || 8416,
  // MySQL 连接池配置（mysql2）
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'syzm_damai_h5',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  },
};

module.exports = syzm_config;
