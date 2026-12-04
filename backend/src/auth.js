/*
 * 姓名：邵玉紫檬 学号：24002120416
 * 时间：2026-12-04 | 大模型：Trae
 * 鉴权模块：
 *   - syzmHash：与前端一致的密码摘要（FNV-1a 32 位 + 固定盐），用于校验数据库中的 syzm_password_hash
 *   - 自研 HMAC-SHA256 签名 token（无状态，不依赖第三方库）：header 携带 Authorization: Bearer <token>
 *   - syzmAuth 中间件：解析并校验 token，挂载 req.syzmUser = { id, role, username }
 *   - syzmAdmin 中间件：要求已登录且 role === 'admin'
 */
const crypto = require('crypto');

const SYZM_TOKEN_SECRET = process.env.SYZM_TOKEN_SECRET || 'syzm_damai_h5_dev_secret_2026';
const SYZM_TOKEN_EXPIRES = parseInt(process.env.SYZM_TOKEN_EXPIRES, 10) || 604800; // 默认 7 天

/* ---------- 密码摘要（与前端 js/api.js 的 syzmHash 完全一致） ---------- */
function syzmHash(password) {
  let hash = 2166136261;
  const text = 'syzm#' + password;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return ('0000000' + hash.toString(16)).slice(-8);
}

/* ---------- base64url 编解码 ---------- */
function syzm_b64urlEncode(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}
function syzm_b64urlDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  return Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64');
}

/* ---------- token 签发与校验 ---------- */
function syzmSignToken(user) {
  const payload = {
    uid: Number(user.id),
    role: String(user.role),
    username: String(user.username),
    exp: Math.floor(Date.now() / 1000) + SYZM_TOKEN_EXPIRES,
  };
  const payloadPart = syzm_b64urlEncode(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', SYZM_TOKEN_SECRET).update(payloadPart).digest();
  return payloadPart + '.' + syzm_b64urlEncode(sig);
}

function syzmVerifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadPart, sigPart] = parts;
  const expected = crypto.createHmac('sha256', SYZM_TOKEN_SECRET).update(payloadPart).digest();
  const actual = syzm_b64urlDecode(sigPart);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    return null;
  }
  try {
    const payload = JSON.parse(syzm_b64urlDecode(payloadPart).toString('utf8'));
    if (!payload || !payload.uid || !payload.role) return null;
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return { id: Number(payload.uid), role: String(payload.role), username: String(payload.username || '') };
  } catch (e) {
    return null;
  }
}

/* ---------- Express 中间件 ---------- */
function syzmAuth(req, res, next) {
  const header = req.headers['authorization'] || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const user = syzmVerifyToken(token);
  if (user) {
    req.syzmUser = user;
  }
  next();
}

function syzmRequireAuth(req, res, next) {
  if (!req.syzmUser) {
    return res.syzm_fail ? res.syzm_fail('未登录或登录已过期', 401) : res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  next();
}

function syzmRequireAdmin(req, res, next) {
  if (!req.syzmUser) {
    return res.syzm_fail ? res.syzm_fail('未登录或登录已过期', 401) : res.status(401).json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  if (req.syzmUser.role !== 'admin') {
    return res.syzm_fail ? res.syzm_fail('无管理员权限', 403) : res.status(403).json({ code: 403, msg: '无管理员权限', data: null });
  }
  next();
}

module.exports = {
  syzmHash,
  syzmSignToken,
  syzmVerifyToken,
  syzmAuth,
  syzmRequireAuth,
  syzmRequireAdmin,
};
