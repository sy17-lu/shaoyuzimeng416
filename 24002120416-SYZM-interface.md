# 接口文档（interface.md）

> 数据方案：路径 C（前端 + 本地 JSON）。`js/api.js` 以函数形式模拟后端接口，所有接口统一返回 `{ code, message, data }`，`code = 0` 表示成功。
> 接口地址为逻辑地址，实际数据来自 `data/24002120416-SYZM.json`（首次加载写入 `localStorage`，作为可持久化的演示数据库）。

## 1. 统一响应结构

```json
{ "code": 0, "message": "ok", "data": {} }
```

| 错误码 | 含义 |
| --- | --- |
| 0 | 成功 |
| 401 | 未登录 / 非管理员 |
| 404 | 资源不存在 |
| 1001 | 用户名或密码错误 |
| 1002 | 用户名已被注册 |
| 1003 | 分类下仍有演出，禁止删除 |
| 1004 | 受保护账号，禁止删除 |

## 2. 前台接口

### 2.1 轮播图

- 地址：`GET /api/banners`
- 参数：无
- 返回：

```json
{ "code": 0, "data": [ { "id": 1, "showId": 1, "img": "images/banner1.png", "title": "周杰伦..." } ] }
```

### 2.2 分类列表

- 地址：`GET /api/categories`
- 返回：`data` 为分类数组，字段 `id / name / short / color`

### 2.3 演出分页列表

- 地址：`GET /api/shows`
- 参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 6 |
| categoryId | number | 否 | 分类 ID，0 表示全部 |
| sort | string | 否 | `hot` 按热度 / `price` 按价格 / `time` 按时间 |

- 返回：

```json
{ "code": 0, "data": { "total": 8, "page": 1, "size": 6, "pages": 2, "list": [ ] } }
```

### 2.4 演出详情

- 地址：`GET /api/shows/:id`（页面通过 `detail.html?id=1` 传参）
- 返回：`data = { show, categoryName, related }`
- 失败：`{ "code": 404, "message": "演出不存在或已下架" }`

### 2.5 关键词搜索

- 地址：`GET /api/search?kw=&page=`
- 说明：匹配演出名称、城市、场馆、简介与标签
- 返回：`{ total, page, pages, list, keyword }`

### 2.6 登录

- 地址：`POST /api/auth/login`
- 参数：`username`、`password`（密码经 FNV-1a + 固定盐摘要后比对，不存明文）
- 返回：`{ token, user: { id, username, nickname, phone, role } }`
- 失败：`{ "code": 1001, "message": "用户名或密码错误" }`

### 2.7 注册

- 地址：`POST /api/auth/register`
- 参数：`username`、`phone`、`password`
- 返回：`{ id, username }`；用户名重复返回 `1002`

### 2.8 我的订单

- 地址：`GET /api/orders?username=demo`
- 返回：订单数组，字段 `orderNo / showName / price / qty / amount / status / createdAt`

### 2.9 提交订单

- 地址：`POST /api/orders`
- 参数：`showId`、`price`、`qty`、`username`
- 返回：新建订单对象（含 `orderNo`）

## 3. 后台接口（需管理员 token）

| 接口 | 地址 | 说明 |
| --- | --- | --- |
| 演出列表 | `GET /api/admin/shows?page=&size=&kw=` | 支持关键词搜索与分页 |
| 新增 / 编辑演出 | `POST /api/admin/shows` | 传 `id` 为编辑，不传为新增 |
| 删除演出 | `DELETE /api/admin/shows/:id` | 同时更新统计 |
| 分类列表 | `GET /api/admin/categories?page=&size=&kw=` | 分页返回 total/page/pages/list，附该分类下演出数量 |
| 新增 / 编辑分类 | `POST /api/admin/categories` | 传 `id` 为编辑，不传为新增 |
| 删除分类 | `DELETE /api/admin/categories/:id` | 分类被占用返回 `1003` |
| 用户列表 | `GET /api/admin/users?page=&size=&kw=` | 分页返回，不返回密码字段 |
| 新增 / 编辑用户 | `POST /api/admin/users` | 传 `id` 为编辑；编辑时密码留空表示不修改 |
| 删除用户 | `DELETE /api/admin/users/:id` | 默认管理员返回 `1004` |
| 仪表盘统计 | `GET /api/admin/stats` | 汇总 + 分类分布 + 近 7 天订单趋势 |
| 恢复演示数据 | `POST /api/admin/reset` | 清除本地存储并重新播种 `24002120416-SYZM.json` |

统计接口返回示例：

```json
{
  "code": 0,
  "data": {
    "totals": { "shows": 8, "categories": 5, "users": 2, "orders": 9, "amount": 5401 },
    "categoryStats": [ { "name": "演唱会", "count": 3 } ],
    "trend": [ { "date": "11-21", "count": 1, "amount": 598 } ]
  }
}
```

## 4. AI 接口

### 4.1 智能选演出

- 地址：`POST /api/ai/recommend`
- 参数：`question`（用户需求，不能为空）
- 逻辑：
  1. 读取 `localStorage.syzm_llm_config` 中的 `endpoint / apiKey / model`；
  2. 已配置则调用 OpenAI 兼容的 `chat/completions` 接口（超时 15s，要求模型返回 JSON `{answer, ids}`）；
  3. 未配置或调用失败时，降级为本地关键词规则推荐。
- 返回：

```json
{
  "code": 0,
  "data": {
    "answer": "根据你的需求……为你挑选了《经典话剧〈人间烟火〉》……",
    "ids": [3, 4, 5],
    "source": "llm"
  }
}
```

`source` 取值：`llm`（大模型）/ `local`（本地规则）。

## 5. 前端调用示例

```javascript
const result = await syzmApi.getShows({ page: 1, size: 4, categoryId: 1 });
if (result.code === 0) {
    document.getElementById('syzmHot').innerHTML = result.data.list.map(syzmShowCardHtml).join('');
}
```
