# syzm_database.md · 数据库变更记录

> 按执行顺序追加所有建库/建表/改表/插数据 SQL，仅凭此文件即可在新机器上完整重建数据库。
> 一律追加写入，禁止覆盖已有内容。


## 初始化数据库（2026-12-04）

```sql
-- 创建数据库

CREATE DATABASE IF NOT EXISTS `syzm_damai_h5` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

DROP TABLE IF EXISTS syzm_order;

DROP TABLE IF EXISTS syzm_show;

DROP TABLE IF EXISTS syzm_category;

DROP TABLE IF EXISTS syzm_user;

DROP TABLE IF EXISTS syzm_banner;

CREATE TABLE syzm_banner (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_show_id INT NOT NULL,
  syzm_img VARCHAR(255) NOT NULL,
  syzm_title VARCHAR(255) NOT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_category (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_name VARCHAR(50) NOT NULL,
  syzm_short VARCHAR(10) NOT NULL,
  syzm_color VARCHAR(20) NOT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_show (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_name VARCHAR(255) NOT NULL,
  syzm_category_id INT NOT NULL,
  syzm_city VARCHAR(50) NOT NULL,
  syzm_venue VARCHAR(255) NOT NULL,
  syzm_start_time VARCHAR(50) NOT NULL,
  syzm_duration VARCHAR(50) DEFAULT NULL,
  syzm_min_price INT NOT NULL,
  syzm_price_list JSON NOT NULL,
  syzm_poster VARCHAR(255) NOT NULL,
  syzm_status VARCHAR(20) NOT NULL,
  syzm_tags JSON NOT NULL,
  syzm_views INT NOT NULL DEFAULT 0,
  syzm_sessions JSON NOT NULL,
  syzm_desc TEXT,
  syzm_notice TEXT,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_user (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_username VARCHAR(50) NOT NULL,
  syzm_nickname VARCHAR(50) DEFAULT NULL,
  syzm_phone VARCHAR(20) DEFAULT NULL,
  syzm_role VARCHAR(20) NOT NULL DEFAULT 'user',
  syzm_password_hash VARCHAR(64) NOT NULL,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id),
  UNIQUE KEY uk_syzm_username (syzm_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_order (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_order_no VARCHAR(50) NOT NULL,
  syzm_show_id INT NOT NULL,
  syzm_show_name VARCHAR(255) NOT NULL,
  syzm_username VARCHAR(50) NOT NULL,
  syzm_price INT NOT NULL,
  syzm_qty INT NOT NULL,
  syzm_amount INT NOT NULL,
  syzm_status VARCHAR(20) NOT NULL,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id),
  UNIQUE KEY uk_syzm_order_no (syzm_order_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO syzm_banner (syzm_id, syzm_show_id, syzm_img, syzm_title) VALUES
  (1, 1, 'images/banner1.png', '周杰伦「嘉年华」世界巡回演唱会'),
  (2, 3, 'images/banner2.png', '经典话剧《人间烟火》'),
  (3, 4, 'images/banner3.png', '夏日狂欢音乐节'),
  (4, 4, 'images/show4.png', '2026 夏日狂欢音乐节'),
  (5, 5, 'images/show5.png', 'CBA 职业篮球联赛（大连赛区）'),
  (6, 6, 'images/show6.png', '城市交响乐团新年音乐会'),
  (7, 7, 'images/show7.png', '脱口秀专场《笑着活下去》'),
  (8, 8, 'images/show8.png', '梵高沉浸式光影艺术展');

INSERT INTO syzm_category (syzm_id, syzm_name, syzm_short, syzm_color) VALUES
  (1, '演唱会', '唱', '#ff4d4f'),
  (2, '话剧舞台剧', '剧', '#fa8c16'),
  (3, '音乐节', '乐', '#13c2c2'),
  (4, '展览', '展', '#722ed1'),
  (5, '体育赛事', '赛', '#1890ff'),
  (6, '脱口秀', '口', '#eb2f96'),
  (7, '音乐会', '音', '#52c41a'),
  (8, '亲子', '亲', '#fadb14');

INSERT INTO syzm_show (syzm_id, syzm_name, syzm_category_id, syzm_city, syzm_venue, syzm_start_time, syzm_duration, syzm_min_price, syzm_price_list, syzm_poster, syzm_status, syzm_tags, syzm_views, syzm_sessions, syzm_desc, syzm_notice, syzm_created_at) VALUES
  (1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 1, '大连', '大连体育中心体育馆', '2026-12-01 19:30', '约150分钟', 380, '[380,580,880,1280]', 'images/show1.png', '售票中', '[\"实名制\",\"不支持退换\"]', 12086, '[\"2026-12-01 19:30\",\"2026-12-02 19:30\",\"2026-12-03 19:30\"]', '华语乐坛天王周杰伦「嘉年华」世界巡回演唱会登陆大连，全新舞美设计与经典曲目串烧，万人合唱的沉浸式现场体验。', '1. 本场演出为实名制购票，入场须携带购票人身份证原件。\n2. 门票一经售出，不支持退换，请确认行程后再下单。\n3. 演出开始前 60 分钟开放检票入场。', '2026-11-18'),
  (2, '五月天「回到那一天」25 周年巡回演唱会', 1, '沈阳', '沈阳奥体中心体育场', '2026-12-05 19:00', '约180分钟', 480, '[480,780,1180,1580]', 'images/show2.png', '售票中', '[\"实名制\",\"大型场馆\"]', 9842, '[\"2026-12-05 19:00\",\"2026-12-06 19:00\"]', '五月天 25 周年巡回演唱会沈阳站，从《倔强》到《突然好想你》，用一场演出回到那一天。', '1. 全场实名制，一人一票一证。\n2. 场馆停车位有限，建议乘坐公共交通前往。\n3. 禁止携带专业摄影设备入场。', '2026-11-20'),
  (3, '经典话剧《人间烟火》', 2, '大连', '大连人民文化俱乐部', '2026-11-20 19:00', '约120分钟', 199, '[199,299,399,599]', 'images/show4.png', '售票中', '[\"话剧\",\"适合全家\"]', 5621, '[\"2026-11-20 19:00\",\"2026-11-21 19:00\"]', '一座老城、一条老街、几户人家，用两个小时讲述三十年的人间烟火气，笑中带泪的现实主义话剧。', '1. 1.2 米以下儿童谢绝入场。\n2. 演出过程中请勿摄像、录音。\n3. 迟到观众请于幕间入场。', '2026-11-10'),
  (4, '2026 夏日狂欢音乐节', 3, '大连', '金石滩海滨广场', '2026-10-25 14:00', '约420分钟', 299, '[299,499,799]', 'images/show3.png', '售票中', '[\"户外\",\"多组艺人\"]', 7350, '[\"2026-10-25 14:00\"]', '海边、落日、乐队与合唱，八组艺人轮番登台，一场从下午嗨到夜晚的夏日音乐派对。', '1. 户外演出，请关注天气并做好防晒。\n2. 禁止携带瓶装饮料及易燃易爆物品入场。\n3. 演出可能因天气原因调整，最终以现场公告为准。', '2026-10-02'),
  (5, 'CBA 职业篮球联赛（大连赛区）', 5, '大连', '大连奥体中心体育馆', '2026-11-10 19:35', '约120分钟', 120, '[120,280,580,880]', 'images/show5.png', '售票中', '[\"体育\",\"对号入座\"]', 4310, '[\"2026-11-10 19:35\",\"2026-11-17 19:35\"]', 'CBA 常规赛大连赛区主场之战，现场为你的主队呐喊助威，感受篮球带来的热血与激情。', '1. 请按票面区域对号入座。\n2. 严禁向场内投掷物品。\n3. 比赛开始后请勿在场内随意走动。', '2026-10-28'),
  (6, '城市交响乐团新年音乐会', 1, '大连', '大连国际会议中心大剧院', '2026-12-31 19:30', '约110分钟', 180, '[180,380,680]', 'images/show6.png', '预售', '[\"音乐会\",\"跨年\"]', 2980, '[\"2026-12-31 19:30\"]', '以一场交响乐告别旧岁、迎接新年，经典曲目与电影配乐精选，适合第一次走进音乐厅的你。', '1. 演出开始后请于曲间入场。\n2. 请将手机调至静音。\n3. 1.2 米以下儿童需持票并由成人陪同。', '2026-11-22'),
  (7, '脱口秀专场《笑着活下去》', 2, '大连', '开心麻花剧场', '2026-11-28 20:00', '约90分钟', 150, '[150,220,320]', 'images/show6.png', '售票中', '[\"脱口秀\",\"18+\"]', 6710, '[\"2026-11-28 20:00\",\"2026-11-29 20:00\"]', '把生活的鸡毛蒜皮讲成段子，一个半小时的密集笑点，看完保证你还能笑着活下去。', '1. 建议 18 岁以上观众观看。\n2. 演出过程中禁止录音录像。\n3. 剧场内禁止饮食。', '2026-11-15'),
  (8, '梵高沉浸式光影艺术展', 4, '大连', '大连当代艺术馆', '2026-11-01 10:00', '约60分钟', 88, '[88,128,168]', 'images/show3.png', '售票中', '[\"展览\",\"亲子\"]', 3120, '[\"2026-11-01 10:00\",\"2026-11-01 14:00\",\"2026-11-02 10:00\"]', '用 360° 投影与环绕音效还原梵高笔下的星空与麦田，走进画中世界的沉浸式艺术体验。', '1. 展览期间可多次入场，出馆需盖章。\n2. 请勿触摸展品与投影设备。\n3. 三脚架、自拍杆禁止带入展厅。', '2026-10-20');

INSERT INTO syzm_user (syzm_id, syzm_username, syzm_nickname, syzm_phone, syzm_role, syzm_password_hash, syzm_created_at) VALUES
  (1, 'admin', '管理员', '13800000001', 'admin', 'edd8c40a', '2026-11-01'),
  (2, 'demo', 'SYZM', '13900000002', 'user', '577549ae', '2026-11-05'),
  (3, 'zhangsan', '张三', '13800000003', 'user', 'edd8c40a', '2026-11-06'),
  (4, 'lisi', '李四', '13800000004', 'user', 'edd8c40a', '2026-11-07'),
  (5, 'wangwu', '王五', '13800000005', 'user', 'edd8c40a', '2026-11-08'),
  (6, 'zhaoliu', '赵六', '13800000006', 'user', 'edd8c40a', '2026-11-09'),
  (7, 'sunqi', '孙七', '13800000007', 'user', 'edd8c40a', '2026-11-10'),
  (8, 'zhouba', '周八', '13800000008', 'user', 'edd8c40a', '2026-11-11');

INSERT INTO syzm_order (syzm_id, syzm_order_no, syzm_show_id, syzm_show_name, syzm_username, syzm_price, syzm_qty, syzm_amount, syzm_status, syzm_created_at) VALUES
  (1, 'D20261121001', 3, '经典话剧《人间烟火》', 'demo', 299, 2, 598, '已支付', '2026-11-21'),
  (2, 'D20261122002', 1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 'demo', 880, 1, 880, '待付款', '2026-11-22'),
  (3, 'D20261123003', 5, 'CBA 职业篮球联赛（大连赛区）', 'demo', 280, 1, 280, '已完成', '2026-11-23'),
  (4, 'D20261124004', 7, '脱口秀专场《笑着活下去》', 'demo', 220, 2, 440, '已支付', '2026-11-24'),
  (5, 'D20261125005', 4, '2026 夏日狂欢音乐节', 'demo', 499, 1, 499, '已支付', '2026-11-25'),
  (6, 'D20261125006', 8, '梵高沉浸式光影艺术展', 'demo', 88, 3, 264, '已完成', '2026-11-25'),
  (7, 'D20261126007', 2, '五月天「回到那一天」25 周年巡回演唱会', 'demo', 780, 1, 780, '已支付', '2026-11-26'),
  (8, 'D20261127008', 1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 'demo', 1280, 1, 1280, '已支付', '2026-11-27'),
  (9, 'D20261127009', 6, '城市交响乐团新年音乐会', 'demo', 380, 1, 380, '待付款', '2026-11-27');
```

## 初始化数据库（2026-12-04）

```sql
-- 创建数据库

CREATE DATABASE IF NOT EXISTS `syzm_damai_h5` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

DROP TABLE IF EXISTS syzm_order;

DROP TABLE IF EXISTS syzm_show;

DROP TABLE IF EXISTS syzm_category;

DROP TABLE IF EXISTS syzm_user;

DROP TABLE IF EXISTS syzm_banner;

CREATE TABLE syzm_banner (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_show_id INT NOT NULL,
  syzm_img VARCHAR(255) NOT NULL,
  syzm_title VARCHAR(255) NOT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_category (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_name VARCHAR(50) NOT NULL,
  syzm_short VARCHAR(10) NOT NULL,
  syzm_color VARCHAR(20) NOT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_show (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_name VARCHAR(255) NOT NULL,
  syzm_category_id INT NOT NULL,
  syzm_city VARCHAR(50) NOT NULL,
  syzm_venue VARCHAR(255) NOT NULL,
  syzm_start_time VARCHAR(50) NOT NULL,
  syzm_duration VARCHAR(50) DEFAULT NULL,
  syzm_min_price INT NOT NULL,
  syzm_price_list JSON NOT NULL,
  syzm_poster VARCHAR(255) NOT NULL,
  syzm_status VARCHAR(20) NOT NULL,
  syzm_tags JSON NOT NULL,
  syzm_views INT NOT NULL DEFAULT 0,
  syzm_sessions JSON NOT NULL,
  syzm_desc TEXT,
  syzm_notice TEXT,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_user (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_username VARCHAR(50) NOT NULL,
  syzm_nickname VARCHAR(50) DEFAULT NULL,
  syzm_phone VARCHAR(20) DEFAULT NULL,
  syzm_role VARCHAR(20) NOT NULL DEFAULT 'user',
  syzm_password_hash VARCHAR(64) NOT NULL,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id),
  UNIQUE KEY uk_syzm_username (syzm_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_order (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_order_no VARCHAR(50) NOT NULL,
  syzm_show_id INT NOT NULL,
  syzm_show_name VARCHAR(255) NOT NULL,
  syzm_username VARCHAR(50) NOT NULL,
  syzm_price INT NOT NULL,
  syzm_qty INT NOT NULL,
  syzm_amount INT NOT NULL,
  syzm_status VARCHAR(20) NOT NULL,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id),
  UNIQUE KEY uk_syzm_order_no (syzm_order_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO syzm_banner (syzm_id, syzm_show_id, syzm_img, syzm_title) VALUES
  (1, 1, 'images/banner1.png', '周杰伦「嘉年华」世界巡回演唱会'),
  (2, 3, 'images/banner2.png', '经典话剧《人间烟火》'),
  (3, 4, 'images/banner3.png', '夏日狂欢音乐节'),
  (4, 4, 'images/show4.png', '2026 夏日狂欢音乐节'),
  (5, 5, 'images/show5.png', 'CBA 职业篮球联赛（大连赛区）'),
  (6, 6, 'images/show6.png', '城市交响乐团新年音乐会'),
  (7, 7, 'images/show7.png', '脱口秀专场《笑着活下去》'),
  (8, 8, 'images/show8.png', '梵高沉浸式光影艺术展');

INSERT INTO syzm_category (syzm_id, syzm_name, syzm_short, syzm_color) VALUES
  (1, '演唱会', '唱', '#ff4d4f'),
  (2, '话剧舞台剧', '剧', '#fa8c16'),
  (3, '音乐节', '乐', '#13c2c2'),
  (4, '展览', '展', '#722ed1'),
  (5, '体育赛事', '赛', '#1890ff'),
  (6, '脱口秀', '口', '#eb2f96'),
  (7, '音乐会', '音', '#52c41a'),
  (8, '亲子', '亲', '#fadb14');

INSERT INTO syzm_show (syzm_id, syzm_name, syzm_category_id, syzm_city, syzm_venue, syzm_start_time, syzm_duration, syzm_min_price, syzm_price_list, syzm_poster, syzm_status, syzm_tags, syzm_views, syzm_sessions, syzm_desc, syzm_notice, syzm_created_at) VALUES
  (1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 1, '大连', '大连体育中心体育馆', '2026-12-01 19:30', '约150分钟', 380, '[380,580,880,1280]', 'images/show1.png', '售票中', '[\"实名制\",\"不支持退换\"]', 12086, '[\"2026-12-01 19:30\",\"2026-12-02 19:30\",\"2026-12-03 19:30\"]', '华语乐坛天王周杰伦「嘉年华」世界巡回演唱会登陆大连，全新舞美设计与经典曲目串烧，万人合唱的沉浸式现场体验。', '1. 本场演出为实名制购票，入场须携带购票人身份证原件。\n2. 门票一经售出，不支持退换，请确认行程后再下单。\n3. 演出开始前 60 分钟开放检票入场。', '2026-11-18'),
  (2, '五月天「回到那一天」25 周年巡回演唱会', 1, '沈阳', '沈阳奥体中心体育场', '2026-12-05 19:00', '约180分钟', 480, '[480,780,1180,1580]', 'images/show2.png', '售票中', '[\"实名制\",\"大型场馆\"]', 9842, '[\"2026-12-05 19:00\",\"2026-12-06 19:00\"]', '五月天 25 周年巡回演唱会沈阳站，从《倔强》到《突然好想你》，用一场演出回到那一天。', '1. 全场实名制，一人一票一证。\n2. 场馆停车位有限，建议乘坐公共交通前往。\n3. 禁止携带专业摄影设备入场。', '2026-11-20'),
  (3, '经典话剧《人间烟火》', 2, '大连', '大连人民文化俱乐部', '2026-11-20 19:00', '约120分钟', 199, '[199,299,399,599]', 'images/show4.png', '售票中', '[\"话剧\",\"适合全家\"]', 5621, '[\"2026-11-20 19:00\",\"2026-11-21 19:00\"]', '一座老城、一条老街、几户人家，用两个小时讲述三十年的人间烟火气，笑中带泪的现实主义话剧。', '1. 1.2 米以下儿童谢绝入场。\n2. 演出过程中请勿摄像、录音。\n3. 迟到观众请于幕间入场。', '2026-11-10'),
  (4, '2026 夏日狂欢音乐节', 3, '大连', '金石滩海滨广场', '2026-10-25 14:00', '约420分钟', 299, '[299,499,799]', 'images/show3.png', '售票中', '[\"户外\",\"多组艺人\"]', 7350, '[\"2026-10-25 14:00\"]', '海边、落日、乐队与合唱，八组艺人轮番登台，一场从下午嗨到夜晚的夏日音乐派对。', '1. 户外演出，请关注天气并做好防晒。\n2. 禁止携带瓶装饮料及易燃易爆物品入场。\n3. 演出可能因天气原因调整，最终以现场公告为准。', '2026-10-02'),
  (5, 'CBA 职业篮球联赛（大连赛区）', 5, '大连', '大连奥体中心体育馆', '2026-11-10 19:35', '约120分钟', 120, '[120,280,580,880]', 'images/show5.png', '售票中', '[\"体育\",\"对号入座\"]', 4310, '[\"2026-11-10 19:35\",\"2026-11-17 19:35\"]', 'CBA 常规赛大连赛区主场之战，现场为你的主队呐喊助威，感受篮球带来的热血与激情。', '1. 请按票面区域对号入座。\n2. 严禁向场内投掷物品。\n3. 比赛开始后请勿在场内随意走动。', '2026-10-28'),
  (6, '城市交响乐团新年音乐会', 1, '大连', '大连国际会议中心大剧院', '2026-12-31 19:30', '约110分钟', 180, '[180,380,680]', 'images/show6.png', '预售', '[\"音乐会\",\"跨年\"]', 2980, '[\"2026-12-31 19:30\"]', '以一场交响乐告别旧岁、迎接新年，经典曲目与电影配乐精选，适合第一次走进音乐厅的你。', '1. 演出开始后请于曲间入场。\n2. 请将手机调至静音。\n3. 1.2 米以下儿童需持票并由成人陪同。', '2026-11-22'),
  (7, '脱口秀专场《笑着活下去》', 2, '大连', '开心麻花剧场', '2026-11-28 20:00', '约90分钟', 150, '[150,220,320]', 'images/show6.png', '售票中', '[\"脱口秀\",\"18+\"]', 6710, '[\"2026-11-28 20:00\",\"2026-11-29 20:00\"]', '把生活的鸡毛蒜皮讲成段子，一个半小时的密集笑点，看完保证你还能笑着活下去。', '1. 建议 18 岁以上观众观看。\n2. 演出过程中禁止录音录像。\n3. 剧场内禁止饮食。', '2026-11-15'),
  (8, '梵高沉浸式光影艺术展', 4, '大连', '大连当代艺术馆', '2026-11-01 10:00', '约60分钟', 88, '[88,128,168]', 'images/show3.png', '售票中', '[\"展览\",\"亲子\"]', 3120, '[\"2026-11-01 10:00\",\"2026-11-01 14:00\",\"2026-11-02 10:00\"]', '用 360° 投影与环绕音效还原梵高笔下的星空与麦田，走进画中世界的沉浸式艺术体验。', '1. 展览期间可多次入场，出馆需盖章。\n2. 请勿触摸展品与投影设备。\n3. 三脚架、自拍杆禁止带入展厅。', '2026-10-20');

INSERT INTO syzm_user (syzm_id, syzm_username, syzm_nickname, syzm_phone, syzm_role, syzm_password_hash, syzm_created_at) VALUES
  (1, 'admin', '管理员', '13800000001', 'admin', 'edd8c40a', '2026-11-01'),
  (2, 'demo', 'SYZM', '13900000002', 'user', '577549ae', '2026-11-05'),
  (3, 'zhangsan', '张三', '13800000003', 'user', 'edd8c40a', '2026-11-06'),
  (4, 'lisi', '李四', '13800000004', 'user', 'edd8c40a', '2026-11-07'),
  (5, 'wangwu', '王五', '13800000005', 'user', 'edd8c40a', '2026-11-08'),
  (6, 'zhaoliu', '赵六', '13800000006', 'user', 'edd8c40a', '2026-11-09'),
  (7, 'sunqi', '孙七', '13800000007', 'user', 'edd8c40a', '2026-11-10'),
  (8, 'zhouba', '周八', '13800000008', 'user', 'edd8c40a', '2026-11-11');

INSERT INTO syzm_order (syzm_id, syzm_order_no, syzm_show_id, syzm_show_name, syzm_username, syzm_price, syzm_qty, syzm_amount, syzm_status, syzm_created_at) VALUES
  (1, 'D20261121001', 3, '经典话剧《人间烟火》', 'demo', 299, 2, 598, '已支付', '2026-11-21'),
  (2, 'D20261122002', 1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 'demo', 880, 1, 880, '待付款', '2026-11-22'),
  (3, 'D20261123003', 5, 'CBA 职业篮球联赛（大连赛区）', 'demo', 280, 1, 280, '已完成', '2026-11-23'),
  (4, 'D20261124004', 7, '脱口秀专场《笑着活下去》', 'demo', 220, 2, 440, '已支付', '2026-11-24'),
  (5, 'D20261125005', 4, '2026 夏日狂欢音乐节', 'demo', 499, 1, 499, '已支付', '2026-11-25'),
  (6, 'D20261125006', 8, '梵高沉浸式光影艺术展', 'demo', 88, 3, 264, '已完成', '2026-11-25'),
  (7, 'D20261126007', 2, '五月天「回到那一天」25 周年巡回演唱会', 'demo', 780, 1, 780, '已支付', '2026-11-26'),
  (8, 'D20261127008', 1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 'demo', 1280, 1, 1280, '已支付', '2026-11-27'),
  (9, 'D20261127009', 6, '城市交响乐团新年音乐会', 'demo', 380, 1, 380, '待付款', '2026-11-27');
```

## 初始化数据库（2026-12-04）

```sql
-- 创建数据库

CREATE DATABASE IF NOT EXISTS `syzm_damai_h5` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

DROP TABLE IF EXISTS syzm_order;

DROP TABLE IF EXISTS syzm_show;

DROP TABLE IF EXISTS syzm_category;

DROP TABLE IF EXISTS syzm_user;

DROP TABLE IF EXISTS syzm_banner;

CREATE TABLE syzm_banner (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_show_id INT NOT NULL,
  syzm_img VARCHAR(255) NOT NULL,
  syzm_title VARCHAR(255) NOT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_category (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_name VARCHAR(50) NOT NULL,
  syzm_short VARCHAR(10) NOT NULL,
  syzm_color VARCHAR(20) NOT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_show (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_name VARCHAR(255) NOT NULL,
  syzm_category_id INT NOT NULL,
  syzm_city VARCHAR(50) NOT NULL,
  syzm_venue VARCHAR(255) NOT NULL,
  syzm_start_time VARCHAR(50) NOT NULL,
  syzm_duration VARCHAR(50) DEFAULT NULL,
  syzm_min_price INT NOT NULL,
  syzm_price_list JSON NOT NULL,
  syzm_poster VARCHAR(255) NOT NULL,
  syzm_status VARCHAR(20) NOT NULL,
  syzm_tags JSON NOT NULL,
  syzm_views INT NOT NULL DEFAULT 0,
  syzm_sessions JSON NOT NULL,
  syzm_desc TEXT,
  syzm_notice TEXT,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_user (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_username VARCHAR(50) NOT NULL,
  syzm_nickname VARCHAR(50) DEFAULT NULL,
  syzm_phone VARCHAR(20) DEFAULT NULL,
  syzm_role VARCHAR(20) NOT NULL DEFAULT 'user',
  syzm_password_hash VARCHAR(64) NOT NULL,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id),
  UNIQUE KEY uk_syzm_username (syzm_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE syzm_order (
  syzm_id INT NOT NULL AUTO_INCREMENT,
  syzm_order_no VARCHAR(50) NOT NULL,
  syzm_show_id INT NOT NULL,
  syzm_show_name VARCHAR(255) NOT NULL,
  syzm_username VARCHAR(50) NOT NULL,
  syzm_price INT NOT NULL,
  syzm_qty INT NOT NULL,
  syzm_amount INT NOT NULL,
  syzm_status VARCHAR(20) NOT NULL,
  syzm_created_at VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (syzm_id),
  UNIQUE KEY uk_syzm_order_no (syzm_order_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO syzm_banner (syzm_id, syzm_show_id, syzm_img, syzm_title) VALUES
  (1, 1, 'images/banner1.png', '周杰伦「嘉年华」世界巡回演唱会'),
  (2, 3, 'images/banner2.png', '经典话剧《人间烟火》'),
  (3, 4, 'images/banner3.png', '夏日狂欢音乐节'),
  (4, 4, 'images/show4.png', '2026 夏日狂欢音乐节'),
  (5, 5, 'images/show5.png', 'CBA 职业篮球联赛（大连赛区）'),
  (6, 6, 'images/show6.png', '城市交响乐团新年音乐会'),
  (7, 7, 'images/show7.png', '脱口秀专场《笑着活下去》'),
  (8, 8, 'images/show8.png', '梵高沉浸式光影艺术展');

INSERT INTO syzm_category (syzm_id, syzm_name, syzm_short, syzm_color) VALUES
  (1, '演唱会', '唱', '#ff4d4f'),
  (2, '话剧舞台剧', '剧', '#fa8c16'),
  (3, '音乐节', '乐', '#13c2c2'),
  (4, '展览', '展', '#722ed1'),
  (5, '体育赛事', '赛', '#1890ff'),
  (6, '脱口秀', '口', '#eb2f96'),
  (7, '音乐会', '音', '#52c41a'),
  (8, '亲子', '亲', '#fadb14');

INSERT INTO syzm_show (syzm_id, syzm_name, syzm_category_id, syzm_city, syzm_venue, syzm_start_time, syzm_duration, syzm_min_price, syzm_price_list, syzm_poster, syzm_status, syzm_tags, syzm_views, syzm_sessions, syzm_desc, syzm_notice, syzm_created_at) VALUES
  (1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 1, '大连', '大连体育中心体育馆', '2026-12-01 19:30', '约150分钟', 380, '[380,580,880,1280]', 'images/show1.png', '售票中', '[\"实名制\",\"不支持退换\"]', 12086, '[\"2026-12-01 19:30\",\"2026-12-02 19:30\",\"2026-12-03 19:30\"]', '华语乐坛天王周杰伦「嘉年华」世界巡回演唱会登陆大连，全新舞美设计与经典曲目串烧，万人合唱的沉浸式现场体验。', '1. 本场演出为实名制购票，入场须携带购票人身份证原件。\n2. 门票一经售出，不支持退换，请确认行程后再下单。\n3. 演出开始前 60 分钟开放检票入场。', '2026-11-18'),
  (2, '五月天「回到那一天」25 周年巡回演唱会', 1, '沈阳', '沈阳奥体中心体育场', '2026-12-05 19:00', '约180分钟', 480, '[480,780,1180,1580]', 'images/show2.png', '售票中', '[\"实名制\",\"大型场馆\"]', 9842, '[\"2026-12-05 19:00\",\"2026-12-06 19:00\"]', '五月天 25 周年巡回演唱会沈阳站，从《倔强》到《突然好想你》，用一场演出回到那一天。', '1. 全场实名制，一人一票一证。\n2. 场馆停车位有限，建议乘坐公共交通前往。\n3. 禁止携带专业摄影设备入场。', '2026-11-20'),
  (3, '经典话剧《人间烟火》', 2, '大连', '大连人民文化俱乐部', '2026-11-20 19:00', '约120分钟', 199, '[199,299,399,599]', 'images/show4.png', '售票中', '[\"话剧\",\"适合全家\"]', 5621, '[\"2026-11-20 19:00\",\"2026-11-21 19:00\"]', '一座老城、一条老街、几户人家，用两个小时讲述三十年的人间烟火气，笑中带泪的现实主义话剧。', '1. 1.2 米以下儿童谢绝入场。\n2. 演出过程中请勿摄像、录音。\n3. 迟到观众请于幕间入场。', '2026-11-10'),
  (4, '2026 夏日狂欢音乐节', 3, '大连', '金石滩海滨广场', '2026-10-25 14:00', '约420分钟', 299, '[299,499,799]', 'images/show3.png', '售票中', '[\"户外\",\"多组艺人\"]', 7350, '[\"2026-10-25 14:00\"]', '海边、落日、乐队与合唱，八组艺人轮番登台，一场从下午嗨到夜晚的夏日音乐派对。', '1. 户外演出，请关注天气并做好防晒。\n2. 禁止携带瓶装饮料及易燃易爆物品入场。\n3. 演出可能因天气原因调整，最终以现场公告为准。', '2026-10-02'),
  (5, 'CBA 职业篮球联赛（大连赛区）', 5, '大连', '大连奥体中心体育馆', '2026-11-10 19:35', '约120分钟', 120, '[120,280,580,880]', 'images/show5.png', '售票中', '[\"体育\",\"对号入座\"]', 4310, '[\"2026-11-10 19:35\",\"2026-11-17 19:35\"]', 'CBA 常规赛大连赛区主场之战，现场为你的主队呐喊助威，感受篮球带来的热血与激情。', '1. 请按票面区域对号入座。\n2. 严禁向场内投掷物品。\n3. 比赛开始后请勿在场内随意走动。', '2026-10-28'),
  (6, '城市交响乐团新年音乐会', 1, '大连', '大连国际会议中心大剧院', '2026-12-31 19:30', '约110分钟', 180, '[180,380,680]', 'images/show6.png', '预售', '[\"音乐会\",\"跨年\"]', 2980, '[\"2026-12-31 19:30\"]', '以一场交响乐告别旧岁、迎接新年，经典曲目与电影配乐精选，适合第一次走进音乐厅的你。', '1. 演出开始后请于曲间入场。\n2. 请将手机调至静音。\n3. 1.2 米以下儿童需持票并由成人陪同。', '2026-11-22'),
  (7, '脱口秀专场《笑着活下去》', 2, '大连', '开心麻花剧场', '2026-11-28 20:00', '约90分钟', 150, '[150,220,320]', 'images/show6.png', '售票中', '[\"脱口秀\",\"18+\"]', 6710, '[\"2026-11-28 20:00\",\"2026-11-29 20:00\"]', '把生活的鸡毛蒜皮讲成段子，一个半小时的密集笑点，看完保证你还能笑着活下去。', '1. 建议 18 岁以上观众观看。\n2. 演出过程中禁止录音录像。\n3. 剧场内禁止饮食。', '2026-11-15'),
  (8, '梵高沉浸式光影艺术展', 4, '大连', '大连当代艺术馆', '2026-11-01 10:00', '约60分钟', 88, '[88,128,168]', 'images/show3.png', '售票中', '[\"展览\",\"亲子\"]', 3120, '[\"2026-11-01 10:00\",\"2026-11-01 14:00\",\"2026-11-02 10:00\"]', '用 360° 投影与环绕音效还原梵高笔下的星空与麦田，走进画中世界的沉浸式艺术体验。', '1. 展览期间可多次入场，出馆需盖章。\n2. 请勿触摸展品与投影设备。\n3. 三脚架、自拍杆禁止带入展厅。', '2026-10-20');

INSERT INTO syzm_user (syzm_id, syzm_username, syzm_nickname, syzm_phone, syzm_role, syzm_password_hash, syzm_created_at) VALUES
  (1, 'admin', '管理员', '13800000001', 'admin', 'edd8c40a', '2026-11-01'),
  (2, 'demo', 'SYZM', '13900000002', 'user', '577549ae', '2026-11-05'),
  (3, 'zhangsan', '张三', '13800000003', 'user', 'edd8c40a', '2026-11-06'),
  (4, 'lisi', '李四', '13800000004', 'user', 'edd8c40a', '2026-11-07'),
  (5, 'wangwu', '王五', '13800000005', 'user', 'edd8c40a', '2026-11-08'),
  (6, 'zhaoliu', '赵六', '13800000006', 'user', 'edd8c40a', '2026-11-09'),
  (7, 'sunqi', '孙七', '13800000007', 'user', 'edd8c40a', '2026-11-10'),
  (8, 'zhouba', '周八', '13800000008', 'user', 'edd8c40a', '2026-11-11');

INSERT INTO syzm_order (syzm_id, syzm_order_no, syzm_show_id, syzm_show_name, syzm_username, syzm_price, syzm_qty, syzm_amount, syzm_status, syzm_created_at) VALUES
  (1, 'D20261121001', 3, '经典话剧《人间烟火》', 'demo', 299, 2, 598, '已支付', '2026-11-21'),
  (2, 'D20261122002', 1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 'demo', 880, 1, 880, '待付款', '2026-11-22'),
  (3, 'D20261123003', 5, 'CBA 职业篮球联赛（大连赛区）', 'demo', 280, 1, 280, '已完成', '2026-11-23'),
  (4, 'D20261124004', 7, '脱口秀专场《笑着活下去》', 'demo', 220, 2, 440, '已支付', '2026-11-24'),
  (5, 'D20261125005', 4, '2026 夏日狂欢音乐节', 'demo', 499, 1, 499, '已支付', '2026-11-25'),
  (6, 'D20261125006', 8, '梵高沉浸式光影艺术展', 'demo', 88, 3, 264, '已完成', '2026-11-25'),
  (7, 'D20261126007', 2, '五月天「回到那一天」25 周年巡回演唱会', 'demo', 780, 1, 780, '已支付', '2026-11-26'),
  (8, 'D20261127008', 1, '周杰伦「嘉年华」世界巡回演唱会·大连站', 'demo', 1280, 1, 1280, '已支付', '2026-11-27'),
  (9, 'D20261127009', 6, '城市交响乐团新年音乐会', 'demo', 380, 1, 380, '待付款', '2026-11-27');
```
