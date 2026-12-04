/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 字段映射层：把数据库 syzm_ 前缀蛇形列 转换为 前端使用的驼峰字段。
 * 数据库表/字段规范要求以 syzm_ 开头，而前端历史代码使用小驼峰（categoryId、minPrice…），
 * 在此集中转换，使路由层返回的数据形状与前端 api.js 契约完全一致，页面零改动。
 * 注意：syzm_mapUser 永远剔除 syzm_password_hash，禁止把密码哈希返回给前端。
 */

function syzm_mapBanner(row) {
  if (!row) return null;
  return { id: row.syzm_id, showId: row.syzm_show_id, img: row.syzm_img, title: row.syzm_title };
}

function syzm_mapCategory(row) {
  if (!row) return null;
  return { id: row.syzm_id, name: row.syzm_name, short: row.syzm_short, color: row.syzm_color };
}

function syzm_mapShow(row) {
  if (!row) return null;
  return {
    id: row.syzm_id,
    name: row.syzm_name,
    categoryId: row.syzm_category_id,
    city: row.syzm_city,
    venue: row.syzm_venue,
    startTime: row.syzm_start_time,
    duration: row.syzm_duration,
    minPrice: row.syzm_min_price,
    priceList: row.syzm_price_list,
    poster: row.syzm_poster,
    status: row.syzm_status,
    tags: row.syzm_tags,
    views: row.syzm_views,
    sessions: row.syzm_sessions,
    desc: row.syzm_desc,
    notice: row.syzm_notice,
    createdAt: row.syzm_created_at,
  };
}

function syzm_mapUser(row) {
  if (!row) return null;
  // 故意不返回 syzm_password_hash
  return {
    id: row.syzm_id,
    username: row.syzm_username,
    nickname: row.syzm_nickname,
    phone: row.syzm_phone,
    role: row.syzm_role,
    createdAt: row.syzm_created_at,
  };
}

function syzm_mapOrder(row) {
  if (!row) return null;
  return {
    id: row.syzm_id,
    orderNo: row.syzm_order_no,
    showId: row.syzm_show_id,
    showName: row.syzm_show_name,
    username: row.syzm_username,
    price: row.syzm_price,
    qty: row.syzm_qty,
    amount: row.syzm_amount,
    status: row.syzm_status,
    createdAt: row.syzm_created_at,
  };
}

// 数组批量映射
const syzm_mapAll = (fn) => (rows) => Array.isArray(rows) ? rows.map(fn) : [];

module.exports = {
  syzm_mapBanner,
  syzm_mapCategory,
  syzm_mapShow,
  syzm_mapUser,
  syzm_mapOrder,
  syzm_mapBanners: syzm_mapAll(syzm_mapBanner),
  syzm_mapCategories: syzm_mapAll(syzm_mapCategory),
  syzm_mapShows: syzm_mapAll(syzm_mapShow),
  syzm_mapUsers: syzm_mapAll(syzm_mapUser),
  syzm_mapOrders: syzm_mapAll(syzm_mapOrder),
};
