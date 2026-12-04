/* ============================================================
   文件：js/api.js
   说明：统一数据接口层（路径 C：本地 JSON + fetch 模拟后端）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   约定：所有接口返回 { code, message, data }，code=0 表示成功
   ============================================================ */

/* ---------- 本地存储键 ---------- */
const SYZM_DB_KEY = 'syzm_db_v1';
const SYZM_TOKEN_KEY = 'syzm_token';
const SYZM_USER_KEY = 'syzm_user';
const SYZM_FAV_KEY = 'syzm_favorites';
const SYZM_HISTORY_KEY = 'syzm_search_history';
const SYZM_DB_VERSION = '2026.12.04';

/* ---------- 通用工具 ---------- */

/** 模拟接口耗时，便于展示加载状态 */
function syzmDelay(ms) {
    return new Promise(function (resolve) {
        setTimeout(resolve, ms || 120);
    });
}

/** 统一成功响应 */
function syzmOk(data, message) {
    return { code: 0, message: message || 'ok', data: data };
}

/** 统一失败响应 */
function syzmFail(code, message) {
    return { code: code, message: message, data: null };
}

/** 密码摘要（FNV-1a 32 位 + 固定盐），避免明文存储 */
function syzmHash(password) {
    let hash = 2166136261;
    const text = 'syzm#' + password;
    for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
    }
    return ('0000000' + hash.toString(16)).slice(-8);
}

/** HTML 转义，防止渲染时注入 */
function syzmEscape(text) {
    return String(text == null ? '' : text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/** 读取 URL 查询参数 */
function syzmQuery(key, fallback) {
    const value = new URLSearchParams(location.search).get(key);
    return value === null || value === '' ? fallback : value;
}

/* ---------- 本地数据仓库（模拟数据库） ---------- */
const syzmDb = {
    cache: null,

    /** 首次加载时把 24002120416-SYZM.json 播种到 localStorage，之后读写都走 localStorage */
    async load() {
        if (this.cache) {
            return this.cache;
        }
        const saved = localStorage.getItem(SYZM_DB_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed && parsed._version === SYZM_DB_VERSION) {
                    this.cache = parsed;
                    return this.cache;
                }
                // 缓存版本对不上（脏数据 / 旧版本），丢弃后重新从 JSON 播种
                localStorage.removeItem(SYZM_DB_KEY);
            } catch (error) {
                localStorage.removeItem(SYZM_DB_KEY);
            }
        }
        const response = await fetch('./data/24002120416-SYZM.json');
        const json = await response.json();
        this.cache = json.data;
        this.cache._version = SYZM_DB_VERSION;
        this.save(this.cache);
        return this.cache;
    },

    save(db) {
        this.cache = db;
        localStorage.setItem(SYZM_DB_KEY, JSON.stringify(db));
    },

    reset() {
        localStorage.removeItem(SYZM_DB_KEY);
        this.cache = null;
    }
};

/* ---------- 登录态 ---------- */
const syzmAuth = {
    getToken() {
        return localStorage.getItem(SYZM_TOKEN_KEY) || '';
    },

    getUser() {
        try {
            return JSON.parse(localStorage.getItem(SYZM_USER_KEY) || 'null');
        } catch (error) {
            return null;
        }
    },

    isLogin() {
        return !!this.getToken() && !!this.getUser();
    },

    isAdmin() {
        const user = this.getUser();
        return this.isLogin() && !!user && user.role === 'admin';
    },

    save(token, user) {
        localStorage.setItem(SYZM_TOKEN_KEY, token);
        localStorage.setItem(SYZM_USER_KEY, JSON.stringify(user));
    },

    clear() {
        localStorage.removeItem(SYZM_TOKEN_KEY);
        localStorage.removeItem(SYZM_USER_KEY);
    },

    /** 页面级拦截：未登录跳登录页，未登录后台跳后台登录 */
    guard(needAdmin) {
        if (!this.isLogin()) {
            const back = encodeURIComponent(location.pathname.split('/').pop() + location.search);
            location.replace('login.html?redirect=' + back);
            return false;
        }
        if (needAdmin && !this.isAdmin()) {
            location.replace('index.html');
            return false;
        }
        return true;
    }
};

/* ---------- 接口实现 ---------- */
const syzmApi = {
    /** GET /api/banners 轮播图 */
    async getBanners() {
        await syzmDelay();
        const db = await syzmDb.load();
        return syzmOk(db.banners);
    },

    /** GET /api/categories 分类列表 */
    async getCategories() {
        await syzmDelay();
        const db = await syzmDb.load();
        return syzmOk(db.categories);
    },

    /** GET /api/shows?page=&size=&categoryId=&sort= 演出分页列表 */
    async getShows(options) {
        const query = Object.assign({ page: 1, size: 6, categoryId: 0, sort: 'hot' }, options || {});
        await syzmDelay();
        const db = await syzmDb.load();
        let list = db.shows.slice();
        if (Number(query.categoryId) > 0) {
            list = list.filter(function (item) {
                return item.categoryId === Number(query.categoryId);
            });
        }
        if (query.sort === 'price') {
            list.sort(function (a, b) {
                return a.minPrice - b.minPrice;
            });
        } else if (query.sort === 'time') {
            list.sort(function (a, b) {
                return a.startTime.localeCompare(b.startTime);
            });
        } else {
            list.sort(function (a, b) {
                return b.views - a.views;
            });
        }
        const total = list.length;
        const start = (Number(query.page) - 1) * Number(query.size);
        return syzmOk({
            total: total,
            page: Number(query.page),
            size: Number(query.size),
            pages: Math.max(1, Math.ceil(total / Number(query.size))),
            list: list.slice(start, start + Number(query.size))
        });
    },

    /** GET /api/shows/:id 演出详情（含相关推荐） */
    async getShowDetail(id) {
        await syzmDelay();
        const db = await syzmDb.load();
        const show = db.shows.find(function (item) {
            return item.id === Number(id);
        });
        if (!show) {
            return syzmFail(404, '演出不存在或已下架');
        }
        const category = db.categories.find(function (item) {
            return item.id === show.categoryId;
        });
        const related = db.shows
            .filter(function (item) {
                return item.categoryId === show.categoryId && item.id !== show.id;
            })
            .slice(0, 2);
        return syzmOk({
            show: show,
            categoryName: category ? category.name : '其他',
            related: related
        });
    },

    /** GET /api/search?kw=&page= 关键词搜索 */
    async searchShows(keyword, page, size) {
        await syzmDelay();
        const db = await syzmDb.load();
        const kw = String(keyword || '').trim().toLowerCase();
        const matched = db.shows.filter(function (item) {
            const text = [item.name, item.city, item.venue, item.desc, item.tags.join('')].join(' ').toLowerCase();
            return !kw || text.indexOf(kw) > -1;
        });
        const current = Number(page || 1);
        const pageSize = Number(size || 6);
        return syzmOk({
            keyword: keyword,
            total: matched.length,
            page: current,
            pages: Math.max(1, Math.ceil(matched.length / pageSize)),
            list: matched.slice((current - 1) * pageSize, current * pageSize)
        });
    },

    /** POST /api/auth/login 登录 */
    async login(payload) {
        await syzmDelay(200);
        const db = await syzmDb.load();
        const user = db.users.find(function (item) {
            return item.username === String(payload.username || '').trim();
        });
        if (!user || user.passwordHash !== syzmHash(payload.password || '')) {
            return syzmFail(1001, '用户名或密码错误');
        }
        const token = 'syzm.' + user.role + '.' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        const profile = {
            id: user.id,
            username: user.username,
            nickname: user.nickname,
            phone: user.phone,
            role: user.role
        };
        syzmAuth.save(token, profile);
        return syzmOk({ token: token, user: profile }, '登录成功');
    },

    /** POST /api/auth/register 注册 */
    async register(payload) {
        await syzmDelay(200);
        const db = await syzmDb.load();
        const username = String(payload.username || '').trim();
        if (db.users.some(function (item) { return item.username === username; })) {
            return syzmFail(1002, '该用户名已被注册');
        }
        const user = {
            id: db.users.length ? Math.max.apply(null, db.users.map(function (item) { return item.id; })) + 1 : 1,
            username: username,
            nickname: payload.nickname || username,
            phone: payload.phone,
            role: 'user',
            passwordHash: syzmHash(payload.password),
            createdAt: new Date().toISOString().slice(0, 10)
        };
        db.users.push(user);
        syzmDb.save(db);
        return syzmOk({ id: user.id, username: user.username }, '注册成功');
    },

    /** GET /api/orders?username= 我的订单 */
    async getOrders(username) {
        await syzmDelay();
        const db = await syzmDb.load();
        const list = db.orders.filter(function (item) {
            return !username || item.username === username;
        });
        return syzmOk(list);
    },

    /** POST /api/orders 提交订单 */
    async createOrder(payload) {
        await syzmDelay(200);
        const db = await syzmDb.load();
        const show = db.shows.find(function (item) {
            return item.id === Number(payload.showId);
        });
        if (!show) {
            return syzmFail(404, '演出不存在');
        }
        const nextId = db.orders.length ? Math.max.apply(null, db.orders.map(function (item) { return item.id; })) + 1 : 1;
        const today = new Date();
        const order = {
            id: nextId,
            orderNo: 'D' + today.toISOString().slice(0, 10).replace(/-/g, '') + String(nextId).padStart(3, '0'),
            showId: show.id,
            showName: show.name,
            username: payload.username || 'demo',
            price: Number(payload.price) || show.minPrice,
            qty: Number(payload.qty) || 1,
            amount: (Number(payload.price) || show.minPrice) * (Number(payload.qty) || 1),
            status: '已支付',
            createdAt: today.toISOString().slice(0, 10)
        };
        db.orders.push(order);
        syzmDb.save(db);
        return syzmOk(order);
    },

    /** GET /api/admin/stats 仪表盘统计（图表数据来源） */
    async getStats() {
        await syzmDelay();
        const db = await syzmDb.load();
        const categoryStats = db.categories.map(function (category) {
            return {
                name: category.name,
                count: db.shows.filter(function (show) {
                    return show.categoryId === category.id;
                }).length
            };
        });
        const trend = [];
        for (let i = 6; i >= 0; i--) {
            const day = new Date();
            day.setDate(day.getDate() - i);
            const key = day.toISOString().slice(0, 10);
            const dayOrders = db.orders.filter(function (order) {
                return order.createdAt === key;
            });
            trend.push({
                date: key.slice(5),
                count: dayOrders.length,
                amount: dayOrders.reduce(function (sum, order) {
                    return sum + order.amount;
                }, 0)
            });
        }
        return syzmOk({
            totals: {
                shows: db.shows.length,
                categories: db.categories.length,
                users: db.users.length,
                orders: db.orders.length,
                amount: db.orders.reduce(function (sum, order) { return sum + order.amount; }, 0)
            },
            categoryStats: categoryStats,
            trend: trend
        });
    },

    /** ------- 后台：演出 CRUD（需管理员） ------- */
    async adminListShows(options) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const query = Object.assign({ page: 1, size: 5, kw: '' }, options || {});
        const db = await syzmDb.load();
        const kw = String(query.kw || '').trim().toLowerCase();
        const matched = db.shows.filter(function (item) {
            return !kw || item.name.toLowerCase().indexOf(kw) > -1;
        });
        return syzmOk({
            total: matched.length,
            page: Number(query.page),
            pages: Math.max(1, Math.ceil(matched.length / query.size)),
            list: matched.slice((query.page - 1) * query.size, query.page * query.size)
        });
    },

    async adminSaveShow(payload) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        const data = payload.data;
        if (data.id) {
            const index = db.shows.findIndex(function (item) {
                return item.id === Number(data.id);
            });
            if (index < 0) {
                return syzmFail(404, '演出不存在');
            }
            db.shows[index] = Object.assign({}, db.shows[index], data, { id: Number(data.id) });
        } else {
            const nextId = db.shows.length ? Math.max.apply(null, db.shows.map(function (item) { return item.id; })) + 1 : 1;
            db.shows.push(Object.assign({
                id: nextId,
                poster: 'images/show1.png',
                status: '售票中',
                tags: ['新上架'],
                views: 0,
                sessions: [data.startTime],
                priceList: [Number(data.minPrice) || 100],
                duration: '约120分钟',
                desc: '暂无演出介绍',
                notice: '请以现场公告为准',
                createdAt: new Date().toISOString().slice(0, 10)
            }, data, { id: nextId }));
        }
        syzmDb.save(db);
        return syzmOk(null, '保存成功');
    },

    async adminDeleteShow(id) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        db.shows = db.shows.filter(function (item) {
            return item.id !== Number(id);
        });
        syzmDb.save(db);
        return syzmOk(null, '删除成功');
    },

    /** ------- 后台：分类 CRUD ------- */
    async adminListCategories(kw) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        const keyword = String(kw || '').trim();
        const list = db.categories.filter(function (item) {
            return !keyword || item.name.indexOf(keyword) > -1;
        }).map(function (item) {
            return Object.assign({}, item, {
                showCount: db.shows.filter(function (show) {
                    return show.categoryId === item.id;
                }).length
            });
        });
        return syzmOk({ total: list.length, list: list });
    },

    async adminSaveCategory(payload) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        const data = payload.data;
        if (!String(data.name || '').trim()) {
            return syzmFail(1005, '分类名称不能为空');
        }
        if (data.id) {
            const index = db.categories.findIndex(function (item) {
                return item.id === Number(data.id);
            });
            if (index < 0) {
                return syzmFail(404, '分类不存在');
            }
            db.categories[index] = Object.assign({}, db.categories[index], data, { id: Number(data.id) });
        } else {
            const nextId = db.categories.length ? Math.max.apply(null, db.categories.map(function (item) { return item.id; })) + 1 : 1;
            db.categories.push({
                id: nextId,
                name: String(data.name).trim(),
                short: String(data.short || data.name).slice(0, 1),
                color: data.color || '#ff4d4f'
            });
        }
        syzmDb.save(db);
        return syzmOk(null, '保存成功');
    },

    async adminDeleteCategory(id) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        const used = db.shows.some(function (show) {
            return show.categoryId === Number(id);
        });
        if (used) {
            return syzmFail(1003, '该分类下仍有演出，无法删除');
        }
        db.categories = db.categories.filter(function (item) {
            return item.id !== Number(id);
        });
        syzmDb.save(db);
        return syzmOk(null, '删除成功');
    },

    /** ------- 后台：用户 CRUD ------- */
    async adminListUsers(kw) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        const keyword = String(kw || '').trim().toLowerCase();
        const list = db.users.filter(function (item) {
            return !keyword || item.username.toLowerCase().indexOf(keyword) > -1;
        }).map(function (item) {
            return {
                id: item.id,
                username: item.username,
                nickname: item.nickname,
                phone: item.phone,
                role: item.role,
                createdAt: item.createdAt
            };
        });
        return syzmOk({ total: list.length, list: list });
    },

    async adminSaveUser(payload) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        const data = payload.data;
        const username = String(data.username || '').trim();
        if (!/^\w{4,16}$/.test(username)) {
            return syzmFail(1005, '用户名需为 4-16 位字母、数字或下划线');
        }
        const duplicate = db.users.some(function (item) {
            return item.username === username && item.id !== Number(data.id || 0);
        });
        if (duplicate) {
            return syzmFail(1002, '该用户名已被注册');
        }
        if (data.id) {
            const index = db.users.findIndex(function (item) {
                return item.id === Number(data.id);
            });
            if (index < 0) {
                return syzmFail(404, '用户不存在');
            }
            const patch = {
                username: username,
                nickname: data.nickname || username,
                phone: data.phone,
                role: data.role === 'admin' ? 'admin' : 'user'
            };
            if (data.password) {
                patch.passwordHash = syzmHash(data.password);
            }
            db.users[index] = Object.assign({}, db.users[index], patch);
        } else {
            if (!data.password || String(data.password).length < 6) {
                return syzmFail(1005, '新用户密码不得少于 6 位');
            }
            const nextId = db.users.length ? Math.max.apply(null, db.users.map(function (item) { return item.id; })) + 1 : 1;
            db.users.push({
                id: nextId,
                username: username,
                nickname: data.nickname || username,
                phone: data.phone || '',
                role: data.role === 'admin' ? 'admin' : 'user',
                passwordHash: syzmHash(data.password),
                createdAt: new Date().toISOString().slice(0, 10)
            });
        }
        syzmDb.save(db);
        return syzmOk(null, '保存成功');
    },

    async adminDeleteUser(id) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        if (Number(id) === 1) {
            return syzmFail(1004, '默认管理员账号不可删除');
        }
        db.users = db.users.filter(function (item) {
            return item.id !== Number(id);
        });
        syzmDb.save(db);
        return syzmOk(null, '删除成功');
    },

    /** GET /api/admin/orders 后台订单列表（需管理员） */
    async adminListOrders(kw) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        const keyword = String(kw || '').trim().toLowerCase();
        const list = db.orders.filter(function (item) {
            return !keyword
                || item.orderNo.toLowerCase().indexOf(keyword) > -1
                || item.showName.toLowerCase().indexOf(keyword) > -1
                || item.username.toLowerCase().indexOf(keyword) > -1;
        }).slice().reverse();
        return syzmOk({ list: list });
    },

    /** PUT /api/admin/orders/:id/status 修改订单状态（需管理员） */
    async adminUpdateOrderStatus(id, status) {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        const db = await syzmDb.load();
        const allowed = ['待付款', '已支付', '已完成', '已取消'];
        if (allowed.indexOf(status) < 0) {
            return syzmFail(1005, '非法的订单状态');
        }
        const index = db.orders.findIndex(function (item) {
            return item.id === Number(id);
        });
        if (index < 0) {
            return syzmFail(404, '订单不存在');
        }
        db.orders[index].status = status;
        syzmDb.save(db);
        return syzmOk(null, '订单状态已更新');
    },

    async adminResetData() {
        if (!syzmAuth.isAdmin()) {
            return syzmFail(401, '未登录或登录已过期');
        }
        syzmDb.reset();
        await syzmDb.load();
        return syzmOk(null, '演示数据已恢复');
    },

    /** POST /api/ai/recommend AI 智能选演出（大模型 + 本地规则兜底） */
    async aiRecommend(payload) {
        const question = String((payload && payload.question) || '').trim();
        if (!question) {
            return syzmFail(1006, '请先描述你想看的演出');
        }
        const db = await syzmDb.load();
        const shows = db.shows.map(function (show) {
            return {
                id: show.id,
                name: show.name,
                city: show.city,
                startTime: show.startTime,
                minPrice: show.minPrice,
                tags: show.tags,
                desc: show.desc
            };
        });
        const config = syzmLlm.getConfig();
        if (config.endpoint && config.apiKey) {
            try {
                const answer = await syzmLlm.chat(config, question, shows);
                if (answer) {
                    return syzmOk({ answer: answer.answer, ids: answer.ids, source: 'llm' });
                }
            } catch (error) {
                console.warn('[AI] 大模型调用失败，已切换本地推荐：', error.message);
            }
        }
        return syzmOk(syzmLlm.localRecommend(question, shows));
    }
};

/* ---------- 大模型调用（OpenAI 兼容协议） ---------- */
const SYZM_LLM_KEY = 'syzm_llm_config';

const syzmLlm = {
    getConfig() {
        try {
            return Object.assign(
                { endpoint: '', apiKey: '', model: 'doubao-seed-1-6' },
                JSON.parse(localStorage.getItem(SYZM_LLM_KEY) || '{}')
            );
        } catch (error) {
            return { endpoint: '', apiKey: '', model: 'doubao-seed-1-6' };
        }
    },

    saveConfig(config) {
        localStorage.setItem(SYZM_LLM_KEY, JSON.stringify(config));
    },

    /** 调用 OpenAI 兼容的 /chat/completions 接口 */
    async chat(config, question, shows) {
        const controller = new AbortController();
        const timer = setTimeout(function () {
            controller.abort();
        }, 15000);
        try {
            const response = await fetch(config.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + config.apiKey
                },
                signal: controller.signal,
                body: JSON.stringify({
                    model: config.model,
                    temperature: 0.7,
                    messages: [
                        {
                            role: 'system',
                            content: '你是票务平台的演出推荐助手。只能从给定的演出列表中选择，用中文回答，'
                                + '输出严格 JSON：{"answer":"80字以内的推荐理由","ids":[演出id数组，最多3个]}。'
                        },
                        {
                            role: 'user',
                            content: '用户需求：' + question + '\n可选演出：' + JSON.stringify(shows)
                        }
                    ]
                })
            });
            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }
            const json = await response.json();
            const text = json.choices[0].message.content.trim();
            const matched = text.match(/\{[\s\S]*\}/);
            const parsed = JSON.parse(matched ? matched[0] : text);
            return {
                answer: String(parsed.answer || ''),
                ids: Array.isArray(parsed.ids) ? parsed.ids.map(Number).slice(0, 3) : []
            };
        } finally {
            clearTimeout(timer);
        }
    },

    /** 本地关键词推荐：未配置 API Key 时兜底，保证演示可用 */
    localRecommend(question, shows) {
        const text = question.toLowerCase();
        const rules = [
            { keys: ['演唱会', '唱歌', '歌手'], category: '演唱会', weight: 3 },
            { keys: ['话剧', '舞台', '戏剧'], category: '话剧', weight: 3 },
            { keys: ['音乐节', '户外', '乐队'], category: '音乐节', weight: 3 },
            { keys: ['展览', '艺术', '看展'], category: '展览', weight: 3 },
            { keys: ['篮球', '体育', '比赛'], category: '体育', weight: 3 },
            { keys: ['便宜', '学生', '低价', '预算'], price: true, weight: 2 },
            { keys: ['亲子', '孩子', '家庭'], tag: '亲子', weight: 2 },
            { keys: ['大连'], city: '大连', weight: 1 }
        ];
        const scored = shows.map(function (show) {
            let score = 0;
            rules.forEach(function (rule) {
                const hit = rule.keys.some(function (key) {
                    return text.indexOf(key) > -1;
                });
                if (!hit) {
                    return;
                }
                if (rule.category && show.name.indexOf(rule.category) > -1) {
                    score += rule.weight;
                }
                if (rule.tag && show.tags.join('').indexOf(rule.tag) > -1) {
                    score += rule.weight;
                }
                if (rule.city && show.city === rule.city) {
                    score += rule.weight;
                }
                if (rule.price && show.minPrice <= 300) {
                    score += rule.weight;
                }
            });
            score += show.minPrice <= 300 ? 0.5 : 0;
            return { show: show, score: score };
        }).sort(function (a, b) {
            return b.score - a.score;
        });
        const picked = scored.slice(0, 3).map(function (item) {
            return item.show;
        });
        const names = picked.map(function (show) {
            return '《' + show.name + '》';
        }).join('、');
        return {
            answer: '根据你的需求「' + question + '」，为你挑选了 ' + names
                + '。其中最低票价 ' + Math.min.apply(null, picked.map(function (show) { return show.minPrice; }))
                + ' 元起，可点击下方卡片查看场次并下单。当前为本地规则推荐，配置大模型密钥后可获得更精准的 AI 解读。',
            ids: picked.map(function (show) {
                return show.id;
            }),
            source: 'local'
        };
    }
};
