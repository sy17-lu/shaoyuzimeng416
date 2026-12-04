<!--
  姓名：邵玉紫檬 学号：24002120416
  时间：2026-12-04 | 大模型：Trae
  说明：后端接口文档。每次创建或修改接口后追加：
        接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
-->

# syzm_interface.md · 大麦 H5 后端接口文档

- 基础地址：`http://127.0.0.1:8416`
- 统一前缀：`/api`
- 统一响应：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败
- 鉴权：需登录接口在请求头携带 `Authorization: Bearer <token>`，token 由登录接口返回
- 跨域：cors 全开放（课程作业）
- 前端适配：`frontend/js/api.js` 会把后端的 `msg` 字段映射为页面使用的 `message`

## 错误码约定

| code | 含义 |
| --- | --- |
| 0 | 成功 |
| -1 | 前端网络错误 / 响应非 JSON |
| 401 | 未登录或 token 无效/过期 |
| 403 | 无权限（非管理员访问后台） |
| 404 | 资源不存在 / 接口不存在 |
| 500 | 服务器内部错误 |
| 1001 | 用户名或密码错误 |
| 1002 | 用户名已被注册 |
| 1003 | 分类下仍有演出，无法删除 |
| 1004 | 默认管理员账号不可删除 |
| 1005 | 参数校验失败（含具体 msg） |
| 1006 | 请先描述想看的演出（AI 推荐） |

---

## 一、公开接口（无需鉴权）

### 1. 健康检查
- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET http://127.0.0.1:8416/api/health`
- 响应格式：
```json
{ "code": 0, "msg": "ok", "data": { "service": "damai-h5-backend", "port": 8416, "time": "2026-12-04T06:00:00.000Z" } }
```
- 修改时间：2026-12-04

### 2. 轮播图列表
- 接口路径：`/api/banners`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET /api/banners`
- 响应格式：`data` 为数组，元素字段：`id / showId / img / title`
```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "showId": 1, "img": "images/banner1.png", "title": "周杰伦演唱会" } ] }
```
- 修改时间：2026-12-04

### 3. 分类列表
- 接口路径：`/api/categories`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：`GET /api/categories`
- 响应格式：`data` 为数组，元素字段：`id / name / short / color`
```json
{ "code": 0, "msg": "ok", "data": [ { "id": 1, "name": "演唱会", "short": "演", "color": "#ff4d4f" } ] }
```
- 修改时间：2026-12-04

### 4. 演出分页列表
- 接口路径：`/api/shows`
- HTTP 方法：`GET`
- 请求参数（Query）：

  | 参数 | 类型 | 必填 | 默认 | 说明 |
  | --- | --- | --- | --- | --- |
  | page | int | 否 | 1 | 页码 |
  | size | int | 否 | 6 | 每页条数 |
  | categoryId | int | 否 | 0 | 分类 id，0 或不传表示全部 |
  | sort | string | 否 | hot | 排序：hot（热度）/ price（低价）/ time（时间） |

- 请求示例：`GET /api/shows?page=1&size=6&categoryId=1&sort=hot`
- 响应格式：
```json
{ "code": 0, "msg": "ok",
  "data": { "total": 8, "page": 1, "size": 6, "pages": 2,
    "list": [ { "id": 1, "name": "周杰伦「嘉年华」世界巡回演唱会·大连站", "categoryId": 1,
      "city": "大连", "venue": "大连体育中心", "startTime": "2026-12-01 19:30",
      "duration": "约120分钟", "minPrice": 380, "priceList": [380, 580, 880],
      "poster": "images/show1.png", "status": "售票中", "tags": ["演唱会","热门"],
      "views": 1200, "sessions": ["2026-12-01 19:30"], "desc": "...", "notice": "...", "createdAt": "2026-12-04" } ] } }
```
- 修改时间：2026-12-04

### 5. 演出详情
- 接口路径：`/api/shows/:id`
- HTTP 方法：`GET`
- 路径参数：`id` 演出 id
- 请求示例：`GET /api/shows/1`
- 响应格式：`data = { show, categoryName, related }`，`related` 为同分类相关演出（最多 2 条）
- 失败：演出不存在 → `{ "code": 404, "msg": "演出不存在或已下架", "data": null }`
- 修改时间：2026-12-04

### 6. 关键词搜索
- 接口路径：`/api/search`
- HTTP 方法：`GET`
- 请求参数（Query）：

  | 参数 | 类型 | 必填 | 默认 | 说明 |
  | --- | --- | --- | --- | --- |
  | kw | string | 否 | '' | 关键词（匹配名称/城市/场馆/介绍/标签） |
  | page | int | 否 | 1 | 页码 |
  | size | int | 否 | 6 | 每页条数 |

- 请求示例：`GET /api/search?kw=演唱会&page=1&size=6`
- 响应格式：`data = { keyword, total, page, pages, list }`
- 修改时间：2026-12-04

---

## 二、认证接口

### 7. 登录
- 接口路径：`/api/auth/login`
- HTTP 方法：`POST`
- 请求参数（Body JSON）：`{ "username": "admin", "password": "123456" }`
- 请求示例：
```bash
POST /api/auth/login
Content-Type: application/json
{ "username": "demo", "password": "syzm2026" }
```
- 响应格式：成功 `data = { token, user }`，`user` 不含密码哈希
```json
{ "code": 0, "msg": "登录成功",
  "data": { "token": "eyJhbG...", "user": { "id": 2, "username": "demo", "nickname": "演示用户", "phone": "13800000000", "role": "user", "createdAt": "2026-12-04" } } }
```
- 失败：密码错误 → `{ "code": 1001, "msg": "用户名或密码错误", "data": null }`
- 修改时间：2026-12-04

### 8. 注册
- 接口路径：`/api/auth/register`
- HTTP 方法：`POST`
- 请求参数（Body JSON）：`{ "username": "newuser", "password": "abc123", "nickname": "新用户", "phone": "13900000000" }`
  - username：4-16 位字母/数字/下划线；password：至少 6 位
- 响应格式：`data = { id, username }`
- 失败：用户名重复 → `code 1002`；格式不对 → `code 1005`
- 修改时间：2026-12-04

---

## 三、订单接口（需登录：`Authorization: Bearer <token>`）

### 9. 我的订单
- 接口路径：`/api/orders`
- HTTP 方法：`GET`
- 请求参数：无（后端按 token 识别当前用户）
- 请求示例：`GET /api/orders` （Header 带 token）
- 响应格式：`data` 为数组，元素字段：`id / orderNo / showId / showName / username / price / qty / amount / status / createdAt`
- 修改时间：2026-12-04

### 10. 下单
- 接口路径：`/api/orders`
- HTTP 方法：`POST`
- 请求参数（Body JSON）：`{ "showId": 1, "price": 580, "qty": 2 }`
  - `price` 必须是该演出 `priceList` 中的有效票价，否则返回 `code 1005`
- 响应格式：`data` 为新建订单对象（字段同上），`amount = price * qty`
- 失败：演出不存在 → `code 404`；参数缺失/票价无效 → `code 1005`；未登录 → `code 401`
- 修改时间：2026-12-04

---

## 四、管理后台接口（需管理员：`Authorization: Bearer <admin token>`）

> 全部后台接口受 `syzmRequireAdmin` 保护。非管理员或未登录返回 `code 401/403`。

### 11. 仪表盘统计
- 接口路径：`/api/admin/stats`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：
```json
{ "code": 0, "msg": "ok",
  "data": {
    "totals": { "shows": 8, "categories": 8, "users": 8, "orders": 9, "amount": 6000 },
    "categoryStats": [ { "name": "演唱会", "count": 2 } ],
    "trend": [ { "date": "11-28", "count": 1, "amount": 380 } ]
  } }
```
- 说明：`trend` 固定为近 7 天，长度 7；`date` 格式 `MM-DD`
- 修改时间：2026-12-04

### 12. 演出分页（后台）
- 接口路径：`/api/admin/shows`
- HTTP 方法：`GET`
- 请求参数（Query）：`page`（默认 1）、`size`（默认 5）、`kw`（按名称模糊）
- 请求示例：`GET /api/admin/shows?page=1&size=5&kw=周`
- 响应格式：`data = { total, page, pages, list }`，`list` 元素同演出详情字段
- 修改时间：2026-12-04

### 13. 演出新增 / 编辑
- 接口路径：`/api/admin/shows`
- HTTP 方法：`POST`
- 请求参数（Body JSON）：`{ "data": { ... } }`
  - `data.id` 存在 → 编辑（更新 name/categoryId/city/venue/startTime/minPrice/status）
  - `data.id` 不存在 → 新增（自动补默认值 poster/tags/sessions/priceList/duration/desc/notice/views/createdAt）
- 请求示例：
```json
{ "data": { "id": 1, "name": "周杰伦演唱会·大连站", "categoryId": 1, "city": "大连", "venue": "大连体育中心", "startTime": "2026-12-01 19:30", "minPrice": 380, "status": "售票中" } }
```
- 响应格式：成功 `data = null`，`msg = "保存成功"`；不存在 → `code 404`
- 修改时间：2026-12-04

### 14. 演出删除
- 接口路径：`/api/admin/shows/:id`
- HTTP 方法：`DELETE`
- 响应格式：`{ "code": 0, "msg": "删除成功", "data": null }`
- 修改时间：2026-12-04

### 15. 分类列表（后台，含 showCount）
- 接口路径：`/api/admin/categories?page=1&size=5&kw=`
- HTTP 方法：`GET`
- 请求参数（Query）：`page`（页码，默认 1）、`size`（每页条数，默认 5）、`kw`（按名称模糊）
- 响应格式：`data = { total, page, pages, list }`，元素字段 `id / name / short / color / showCount`
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "total": 8, "page": 1, "pages": 2, "list": [ { "id": 1, "name": "演唱会", "showCount": 3 } ] } }`
- 修改时间：2026-12-04（新增 page/size 分页）

### 16. 分类新增 / 编辑
- 接口路径：`/api/admin/categories`
- HTTP 方法：`POST`
- 请求参数（Body JSON）：`{ "data": { "id": 1, "name": "演唱会", "short": "演", "color": "#ff4d4f" } }`
  - `data.id` 存在 → 编辑；否则新增
- 失败：名称为空 → `code 1005`；不存在 → `code 404`
- 响应格式：成功 `msg = "保存成功"`
- 修改时间：2026-12-04

### 17. 分类删除
- 接口路径：`/api/admin/categories/:id`
- HTTP 方法：`DELETE`
- 失败：该分类下仍有演出 → `{ "code": 1003, "msg": "该分类下仍有演出，无法删除", "data": null }`
- 修改时间：2026-12-04

### 18. 用户列表（后台）
- 接口路径：`/api/admin/users?page=1&size=5&kw=`
- HTTP 方法：`GET`
- 请求参数（Query）：`page`（页码，默认 1）、`size`（每页条数，默认 5）、`kw`（按用户名模糊）
- 响应格式：`data = { total, page, pages, list }`，元素字段 `id / username / nickname / phone / role / createdAt`（**不含密码哈希**）
- 响应示例：`{ "code": 0, "msg": "ok", "data": { "total": 8, "page": 1, "pages": 2, "list": [ { "id": 1, "username": "admin", "nickname": "管理员", "role": "admin" } ] } }`
- 修改时间：2026-12-04（新增 page/size 分页）

### 19. 用户新增 / 编辑
- 接口路径：`/api/admin/users`
- HTTP 方法：`POST`
- 请求参数（Body JSON）：`{ "data": { ... } }`
  - 编辑：`data.id` 存在，`data.password` 非空时才更新密码哈希
  - 新增：`data.password` 至少 6 位
- 失败：用户名格式错 → `code 1005`；重复 → `code 1002`；新用户密码过短 → `code 1005`；不存在 → `code 404`
- 修改时间：2026-12-04

### 20. 用户删除
- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`DELETE`
- 失败：删除 id=1（默认管理员）→ `{ "code": 1004, "msg": "默认管理员账号不可删除", "data": null }`
- 修改时间：2026-12-04

### 21. 订单列表（后台，倒序）
- 接口路径：`/api/admin/orders`
- HTTP 方法：`GET`
- 请求参数（Query）：`kw`（匹配订单号/演出名/用户名）
- 响应格式：`data = { list }`，元素为订单对象（原始字段 `price / qty / amount`）
  - 前端 `api.js` 的 `adminListOrders` 会在此基础上加别名 `unitPrice / quantity / totalAmount`
- 修改时间：2026-12-04

### 22. 修改订单状态
- 接口路径：`/api/admin/orders/:id/status`
- HTTP 方法：`PUT`
- 请求参数（Body JSON）：`{ "status": "已完成" }`
  - 允许值：`待付款 / 已支付 / 已完成 / 已取消`
- 失败：非法状态 → `code 1005`；订单不存在 → `code 404`
- 响应格式：成功 `msg = "订单状态已更新"`
- 修改时间：2026-12-04

### 23. 恢复演示数据
- 接口路径：`/api/admin/reset`
- HTTP 方法：`POST`
- 请求参数：无
- 说明：清空 5 张表并重新播种 `data/24002120416-SYZM.json` 的演示数据（每表 ≥8 条）
- 响应格式：`{ "code": 0, "msg": "演示数据已恢复", "data": null }`
- 修改时间：2026-12-04
