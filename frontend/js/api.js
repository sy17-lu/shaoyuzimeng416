/* ============================================================
   文件：js/api.js
   说明：统一数据接口层（路径 D：Node.js + Express 后端）
         所有数据走 fetch('/api/...')，不再读写 localStorage 业务库；
         登录态 token 仍存 localStorage（syzm_token / syzm_user）。
   作者：邵玉紫檬　学号：24002120416　时间：2026-12-04　大模型：Trae
   约定：前端统一返回 { code, message, data }，code=0 表示成功；
         后端规范返回 msg，本层把 msg 适配为 message 供页面使用。
   ============================================================ */

/* ---------- 本地存储键 ---------- */
const SYZM_TOKEN_KEY = 'syzm_token';
const SYZM_USER_KEY = 'syzm_user';
const SYZM_FAV_KEY = 'syzm_favorites';
const SYZM_HISTORY_KEY = 'syzm_search_history';

/* ---------- 通用工具 ---------- */

/** 模拟接口耗时（保留兼容，页面未直接依赖，仅占位） */
function syzmDelay(ms) {
    return new Promise(function (resolve) {
        setTimeout(resolve, ms || 0);
    });
}

/** 密码摘要（FNV-1a 32 位 + 固定盐），注册/改密时前端先摘要，与后端一致 */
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

/* ---------- 后端请求适配层 ---------- */

/**
 * 统一请求后端 /api 接口：
 *   - 自动携带 Authorization: Bearer <token>
 *   - 对象 body 自动 JSON 序列化
 *   - 把后端 { code, msg, data } 适配为前端 { code, message, data }
 *   - 网络异常返回 { code:-1, message:'网络错误', data:null }
 */
async function syzmRequest(url, options) {
    const opts = Object.assign({ method: 'GET', headers: {} }, options || {});
    const token = syzmAuth.getToken();
    if (token) {
        opts.headers['Authorization'] = 'Bearer ' + token;
    }
    if (opts.body && typeof opts.body === 'object') {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(opts.body);
    }
    let resp;
    try {
        resp = await fetch(url, opts);
    } catch (error) {
        return { code: -1, message: '网络错误，请检查后端服务', data: null };
    }
    let json = null;
    try {
        json = await resp.json();
    } catch (error) {
        json = null;
    }
    if (!json || typeof json.code !== 'number') {
        return { code: resp.ok ? -1 : resp.status, message: (json && json.msg) || ('HTTP ' + resp.status), data: null };
    }
    return {
        code: json.code,
        message: json.msg,
        data: json.data === undefined ? null : json.data
    };
}

/** 拼查询串 */
function syzmBuildQuery(params) {
    const usp = new URLSearchParams();
    Object.keys(params || {}).forEach(function (key) {
        const value = params[key];
        if (value !== undefined && value !== null && value !== '') {
            usp.set(key, value);
        }
    });
    const qs = usp.toString();
    return qs ? ('?' + qs) : '';
}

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

/* ---------- 接口实现（全部走后端 /api） ---------- */
const syzmApi = {
    /** GET /api/banners 轮播图 */
    async getBanners() {
        return syzmRequest('/api/banners');
    },

    /** GET /api/categories 分类列表 */
    async getCategories() {
        return syzmRequest('/api/categories');
    },

    /** GET /api/shows?page=&size=&categoryId=&sort= 演出分页列表 */
    async getShows(options) {
        const query = Object.assign({ page: 1, size: 6, categoryId: 0, sort: 'hot' }, options || {});
        return syzmRequest('/api/shows' + syzmBuildQuery({
            page: query.page,
            size: query.size,
            categoryId: Number(query.categoryId) > 0 ? query.categoryId : '',
            sort: query.sort
        }));
    },

    /** GET /api/shows/:id 演出详情（含分类名 + 相关推荐） */
    async getShowDetail(id) {
        return syzmRequest('/api/shows/' + encodeURIComponent(id));
    },

    /** GET /api/search?kw=&page=&size= 关键词搜索 */
    async searchShows(keyword, page, size) {
        return syzmRequest('/api/search' + syzmBuildQuery({
            kw: keyword,
            page: page || 1,
            size: size || 6
        }));
    },

    /** POST /api/auth/login 登录 */
    async login(payload) {
        const result = await syzmRequest('/api/auth/login', {
            method: 'POST',
            body: { username: payload.username, password: payload.password }
        });
        if (result.code === 0 && result.data && result.data.token) {
            syzmAuth.save(result.data.token, result.data.user);
        }
        return result;
    },

    /** POST /api/auth/register 注册 */
    async register(payload) {
        return syzmRequest('/api/auth/register', {
            method: 'POST',
            body: {
                username: payload.username,
                password: payload.password,
                nickname: payload.nickname,
                phone: payload.phone
            }
        });
    },

    /** GET /api/orders 当前登录用户的订单（后端按 token 识别用户，忽略入参 username） */
    async getOrders(username) {
        return syzmRequest('/api/orders');
    },

    /** POST /api/orders 提交订单 */
    async createOrder(payload) {
        return syzmRequest('/api/orders', {
            method: 'POST',
            body: {
                showId: payload.showId,
                price: payload.price,
                qty: payload.qty
            }
        });
    },

    /** GET /api/admin/stats 仪表盘统计（图表数据来源） */
    async getStats() {
        return syzmRequest('/api/admin/stats');
    },

    /** ------- 后台：演出 CRUD（需管理员，后端校验 token） ------- */
    async adminListShows(options) {
        const query = Object.assign({ page: 1, size: 5, kw: '' }, options || {});
        return syzmRequest('/api/admin/shows' + syzmBuildQuery({
            page: query.page,
            size: query.size,
            kw: query.kw
        }));
    },

    async adminSaveShow(payload) {
        return syzmRequest('/api/admin/shows', { method: 'POST', body: { data: payload.data } });
    },

    async adminDeleteShow(id) {
        return syzmRequest('/api/admin/shows/' + encodeURIComponent(id), { method: 'DELETE' });
    },

    /** ------- 后台：分类 CRUD ------- */
    async adminListCategories(options) {
        const query = Object.assign({ page: 1, size: 5, kw: '' }, typeof options === 'string' ? { kw: options } : (options || {}));
        return syzmRequest('/api/admin/categories' + syzmBuildQuery({
            page: query.page,
            size: query.size,
            kw: query.kw
        }));
    },

    async adminSaveCategory(payload) {
        return syzmRequest('/api/admin/categories', { method: 'POST', body: { data: payload.data } });
    },

    async adminDeleteCategory(id) {
        return syzmRequest('/api/admin/categories/' + encodeURIComponent(id), { method: 'DELETE' });
    },

    /** ------- 后台：用户 CRUD ------- */
    async adminListUsers(options) {
        const query = Object.assign({ page: 1, size: 5, kw: '' }, typeof options === 'string' ? { kw: options } : (options || {}));
        return syzmRequest('/api/admin/users' + syzmBuildQuery({
            page: query.page,
            size: query.size,
            kw: query.kw
        }));
    },

    async adminSaveUser(payload) {
        return syzmRequest('/api/admin/users', { method: 'POST', body: { data: payload.data } });
    },

    async adminDeleteUser(id) {
        return syzmRequest('/api/admin/users/' + encodeURIComponent(id), { method: 'DELETE' });
    },

    /** GET /api/admin/orders 后台订单列表：后端返回原始字段 price/qty/amount，
     *  这里按 admin.js 期望做别名映射（unitPrice/quantity/totalAmount）。 */
    async adminListOrders(kw) {
        const result = await syzmRequest('/api/admin/orders' + syzmBuildQuery({ kw: kw }));
        if (result.code === 0 && result.data && Array.isArray(result.data.list)) {
            result.data.list = result.data.list.map(function (order) {
                return Object.assign({}, order, {
                    unitPrice: order.price,
                    quantity: order.qty,
                    totalAmount: order.amount
                });
            });
        }
        return result;
    },

    /** PUT /api/admin/orders/:id/status 修改订单状态 */
    async adminUpdateOrderStatus(id, status) {
        return syzmRequest('/api/admin/orders/' + encodeURIComponent(id) + '/status', {
            method: 'PUT',
            body: { status: status }
        });
    },

    async adminResetData() {
        return syzmRequest('/api/admin/reset', { method: 'POST' });
    },

    /** AI 智能选演出：演出数据改从后端取，大模型 + 本地规则兜底 */
    async aiRecommend(payload) {
        const question = String((payload && payload.question) || '').trim();
        if (!question) {
            return { code: 1006, message: '请先描述你想看的演出', data: null };
        }
        const showsResult = await syzmRequest('/api/shows?page=1&size=100');
        if (showsResult.code !== 0 || !showsResult.data || !Array.isArray(showsResult.data.list)) {
            return { code: -1, message: '演出数据加载失败', data: null };
        }
        const shows = showsResult.data.list.map(function (show) {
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
                    return { code: 0, message: 'ok', data: { answer: answer.answer, ids: answer.ids, source: 'llm' } };
                }
            } catch (error) {
                console.warn('[AI] 大模型调用失败，已切换本地推荐：', error.message);
            }
        }
        const local = syzmLlm.localRecommend(question, shows);
        return { code: 0, message: 'ok', data: local };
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
                if (rule.tag && (show.tags || []).join('').indexOf(rule.tag) > -1) {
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
        const minPrice = picked.length ? Math.min.apply(null, picked.map(function (show) { return show.minPrice; })) : 0;
        return {
            answer: '根据你的需求「' + question + '」，为你挑选了 ' + names
                + '。其中最低票价 ' + minPrice
                + ' 元起，可点击下方卡片查看场次并下单。当前为本地规则推荐，配置大模型密钥后可获得更精准的 AI 解读。',
            ids: picked.map(function (show) {
                return show.id;
            }),
            source: 'local'
        };
    }
};
