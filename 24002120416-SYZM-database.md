# 数据结构说明（database.md）

> 数据方案为路径 C：以 `data/24002120416-SYZM.json` 作为初始数据，首次访问时整体写入 `localStorage`（键名 `syzm_db_v1`），后续增删改直接作用于本地存储，因此刷新页面后数据仍然保留。后台「恢复演示数据」可重新播种。

## 1. 实体关系

```
categories（分类）1 ── n shows（演出）
users（用户）1 ── n orders（订单）
shows（演出）1 ── n orders（订单）
```

## 2. categories · 演出分类

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | number | 主键，自增 |
| name | string | 分类名称，如「演唱会」 |
| short | string | 入口图标文字，单字 |
| color | string | 主题色，用于分类入口底色 |

## 3. shows · 演出

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | number | 主键，自增 |
| name | string | 演出名称 |
| categoryId | number | 外键 → categories.id |
| city | string | 城市 |
| venue | string | 场馆 |
| startTime | string | 首场时间，`YYYY-MM-DD HH:mm` |
| duration | string | 演出时长描述 |
| minPrice | number | 最低票价，列表展示用 |
| priceList | number[] | 可选票档 |
| poster | string | 海报相对路径 |
| status | string | 售票中 / 预售 / 已结束 |
| tags | string[] | 标签，最多展示 2 个 |
| views | number | 浏览量，用于热度排序 |
| sessions | string[] | 可选购场次 |
| desc | string | 演出介绍 |
| notice | string | 购票须知，`\n` 换行 |
| createdAt | string | 上架日期 |

## 4. users · 用户

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | number | 主键，自增 |
| username | string | 登录名，唯一 |
| nickname | string | 昵称 |
| phone | string | 手机号 |
| role | string | `admin` / `user` |
| passwordHash | string | FNV-1a 32 位摘要（加固定盐），不存明文 |
| createdAt | string | 注册日期 |

## 5. orders · 订单

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | number | 主键，自增 |
| orderNo | string | 订单号，`D + 日期 + 序号` |
| showId | number | 外键 → shows.id |
| showName | string | 演出名称冗余字段 |
| username | string | 外键 → users.username |
| price | number | 单价 |
| qty | number | 数量（1-6） |
| amount | number | 总价 = price × qty |
| status | string | 待付款 / 已支付 / 已完成 |
| createdAt | string | 下单日期 |

## 6. 其余数据

| 键 | 说明 |
| --- | --- |
| banners | 首页轮播图，`showId` 关联演出 |
| localStorage: `syzm_token` | 登录令牌 |
| localStorage: `syzm_user` | 当前登录用户信息 |
| localStorage: `syzm_favorites` | 收藏的演出 ID 数组 |
| localStorage: `syzm_search_history` | 搜索历史，最多 8 条 |
| localStorage: `syzm_llm_config` | 大模型配置 `{ endpoint, apiKey, model }`，未配置时走本地推荐 |

## 7. 字段示例

```json
{
  "id": 1,
  "name": "周杰伦「嘉年华」世界巡回演唱会·大连站",
  "categoryId": 1,
  "city": "大连",
  "venue": "大连体育中心体育馆",
  "startTime": "2026-12-01 19:30",
  "duration": "约150分钟",
  "minPrice": 380,
  "priceList": [380, 580, 880, 1280],
  "poster": "images/show1.png",
  "status": "售票中",
  "tags": ["实名制", "不支持退换"],
  "views": 12086,
  "sessions": ["2026-12-01 19:30", "2026-12-02 19:30"],
  "createdAt": "2026-11-18"
}
```
