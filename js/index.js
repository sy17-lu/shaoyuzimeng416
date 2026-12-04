/* ============================================================
   文件：js/index.js
   说明：首页逻辑（抢票播报站、近期演出、更多演出，1:1 对齐大麦）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

/** 分类 id -> 名称 映射 */
let syzmCategoryMap = {};

/** 把 "2026-12-01 19:30" 转成 "2026.12.01" */
function syzmFormatDate(value) {
    const text = String(value || '');
    const m = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? m[1] + '.' + m[2] + '.' + m[3] : text;
}

/** 伪大麦评分（基于 id 稳定生成，7.5 - 9.9） */
function syzmRating(show) {
    const score = 7.5 + (Number(show.id) * 0.37) % 2.4;
    return Math.min(9.9, score).toFixed(1);
}

/** 大麦竖向卡片 HTML（富信息：评分 / 场馆 / 标签 / 价格） */
function syzmVcardHtml(show) {
    const catName = syzmCategoryMap[show.categoryId] || '演出';
    const tags = (show.tags || []).slice(0, 3).map(function (tag, index) {
        const cls = index === 0 ? 'syzm-vtag--pink' : (index === 1 ? 'syzm-vtag--soft' : 'syzm-vtag--line');
        return '<span class="syzm-vtag ' + cls + '">' + syzmEscape(tag) + '</span>';
    }).join('');
    return ''
        + '<a class="syzm-vcard" href="detail.html?id=' + show.id + '">'
        + '  <div class="syzm-vcard__poster">'
        + '    <img src="' + show.poster + '" alt="' + syzmEscape(show.name) + '" loading="lazy">'
        + '    <span class="syzm-vcard__cat">' + syzmEscape(catName) + '</span>'
        + '  </div>'
        + '  <div class="syzm-vcard__body">'
        + '    <div class="syzm-vcard__top">'
        + '      <h3 class="syzm-vcard__name">' + syzmEscape(show.name) + '</h3>'
        + '      <span class="syzm-vcard__price">' + syzmMoney(show.minPrice) + '<span> 起</span></span>'
        + '    </div>'
        + '    <p class="syzm-vcard__rating">大麦评分<em>' + syzmRating(show) + '</em></p>'
        + '    <p class="syzm-vcard__date">' + syzmFormatDate(show.startTime) + '</p>'
        + '    <p class="syzm-vcard__venue">' + syzmEscape(show.city) + ' | ' + syzmEscape(show.venue) + '</p>'
        + '    <div class="syzm-vcard__tags">' + tags + '</div>'
        + '  </div>'
        + '</a>';
}

/** 近期演出横向卡片 HTML */
function syzmHcardHtml(show) {
    const promos = ['限时特惠', '周三半价', '满减', '热卖中'];
    const promo = promos[Number(show.id) % promos.length];
    return ''
        + '<a class="syzm-hcard" href="detail.html?id=' + show.id + '">'
        + '  <img class="syzm-hcard__poster" src="' + show.poster + '" alt="' + syzmEscape(show.name) + '" loading="lazy">'
        + '  <h3 class="syzm-hcard__name">' + syzmEscape(show.name) + '</h3>'
        + '  <div class="syzm-hcard__bottom">'
        + '    <span class="syzm-hcard__price">' + syzmMoney(show.minPrice) + '<span> 起</span></span>'
        + '    <span class="syzm-vtag syzm-vtag--pink">' + promo + '</span>'
        + '  </div>'
        + '</a>';
}

/** 渲染抢票播报站（取 banner 第一条 + 对应演出） */
async function syzmRenderBroadcast(banners) {
    const box = document.getElementById('syzmBroadcast');
    if (!box || !banners.length) {
        return;
    }
    const banner = banners[0];
    let show = null;
    try {
        const detail = await syzmApi.getShowDetail(banner.showId);
        if (detail.code === 0) {
            show = detail.data.show;
        }
    } catch (error) { /* ignore */ }

    const price = show ? syzmMoney(show.minPrice) : '¥380';
    const views = show ? (show.views >= 10000 ? (show.views / 10000).toFixed(1) + '万人围观' : show.views + '人围观') : '7.6万人围观';
    const avatar = banner.img || 'images/show1.png';

    box.innerHTML = ''
        + '<a href="detail.html?id=' + banner.showId + '" style="display:block;color:inherit">'
        + '  <div class="syzm-broadcast__head">'
        + '    <span class="syzm-broadcast__title">抢票播报站</span>'
        + '    <span class="syzm-broadcast__arrow">›</span>'
        + '  </div>'
        + '  <div class="syzm-broadcast__body">'
        + '    <div class="syzm-broadcast__avatar">'
        + '      <img src="' + avatar + '" alt="' + syzmEscape(banner.title) + '">'
        + '      <span class="syzm-broadcast__badge">推荐</span>'
        + '    </div>'
        + '    <div class="syzm-broadcast__main">'
        + '      <p class="syzm-broadcast__name">' + syzmEscape(banner.title) + '</p>'
        + '      <div class="syzm-broadcast__row">'
        + '        <span class="syzm-broadcast__price">' + price + '<span style="font-size:11px;font-weight:400"> 起</span></span>'
        + '        <span class="syzm-broadcast__views">' + views + '</span>'
        + '      </div>'
        + '    </div>'
        + '    <div class="syzm-broadcast__side">'
        + '      <p class="syzm-broadcast__opentip">今天14:23开抢</p>'
        + '      <span class="syzm-broadcast__countdown" id="syzmCountdown">00:40:51</span>'
        + '    </div>'
        + '  </div>'
        + '</a>';

    syzmStartCountdown();
}

/** 倒计时：目标 = 当前时间 + 40 分 51 秒，逐秒刷新 */
function syzmStartCountdown() {
    const el = document.getElementById('syzmCountdown');
    if (!el) {
        return;
    }
    const target = Date.now() + 40 * 60 * 1000 + 51 * 1000;
    function tick() {
        let diff = Math.max(0, Math.floor((target - Date.now()) / 1000));
        const h = String(Math.floor(diff / 3600)).padStart(2, '0');
        const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
        const s = String(diff % 60).padStart(2, '0');
        el.textContent = h + ':' + m + ':' + s;
    }
    tick();
    setInterval(tick, 1000);
}

/** 渲染星期 tab（今天起未来 7 天） */
function syzmRenderWeekdays() {
    const box = document.getElementById('syzmWeekdays');
    if (!box) {
        return;
    }
    const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const labels = ['今天', '明天', '周五', '周六', '周日', '周一', '周二'];
    const today = new Date();
    const items = labels.map(function (label, index) {
        const day = new Date(today);
        day.setDate(today.getDate() + index);
        const week = names[day.getDay()];
        const text = index === 0 ? '今天' : (index === 1 ? '明天' : week);
        return '<span class="syzm-weekday' + (index === 0 ? ' is-active' : '') + '" data-syzm-weekday="' + index + '">' + text + '</span>';
    });
    box.innerHTML = items.join('');
    box.querySelectorAll('[data-syzm-weekday]').forEach(function (item) {
        item.addEventListener('click', function () {
            box.querySelectorAll('.syzm-weekday').forEach(function (i) {
                i.classList.toggle('is-active', i === item);
            });
        });
    });
}

/** 渲染近期演出横向滚动 */
async function syzmRenderRecent() {
    const box = document.getElementById('syzmRecentScroll');
    if (!box) {
        return;
    }
    const result = await syzmApi.getShows({ page: 1, size: 8, sort: 'time' });
    box.innerHTML = result.data.list.map(syzmHcardHtml).join('');
}

/** 渲染更多演出竖向列表 */
async function syzmRenderMore() {
    const box = document.getElementById('syzmMoreList');
    if (!box) {
        return;
    }
    const result = await syzmApi.getShows({ page: 1, size: 8, sort: 'hot' });
    box.innerHTML = result.data.list.length
        ? result.data.list.map(syzmVcardHtml).join('')
        : syzmEmptyHtml('暂无演出', '换个分类看看吧');
}

/** 筛选栏排序切换（推荐 / 距离最近） */
function syzmBindFilter() {
    const bar = document.querySelector('.syzm-filterbar');
    if (!bar) {
        return;
    }
    bar.querySelectorAll('[data-syzm-filter="sort"]').forEach(function (item) {
        item.addEventListener('click', async function () {
            bar.querySelectorAll('[data-syzm-filter="sort"]').forEach(function (i) {
                i.classList.toggle('is-active', i === item);
            });
            const sort = item.getAttribute('data-sort') === 'price' ? 'price' : 'hot';
            const box = document.getElementById('syzmMoreList');
            if (box) {
                box.innerHTML = '<div class="syzm-loading">加载中</div>';
                const result = await syzmApi.getShows({ page: 1, size: 8, sort: sort });
                box.innerHTML = result.data.list.map(syzmVcardHtml).join('');
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', async function () {
    // 构建分类映射
    const categoryResult = await syzmApi.getCategories();
    (categoryResult.data || []).forEach(function (cat) {
        syzmCategoryMap[cat.id] = cat.name;
    });

    const bannerResult = await syzmApi.getBanners();
    syzmRenderBroadcast(bannerResult.data);

    syzmRenderWeekdays();
    await syzmRenderRecent();
    await syzmRenderMore();
    syzmBindFilter();
});
