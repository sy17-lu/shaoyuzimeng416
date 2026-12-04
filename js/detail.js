/* ============================================================
   文件：js/detail.js
   说明：演出详情页（URL 传参取 id，场次 / 票价选择，收藏，立即购票，1:1 对齐大麦）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

const syzmDetailState = {
    showId: Number(syzmQuery('id', 0)),
    show: null,
    session: '',
    price: 0
};

/** 渲染详情主体 */
function syzmRenderDetail(result) {
    const box = document.getElementById('syzmDetail');
    const show = result.data.show;
    syzmDetailState.show = show;
    syzmDetailState.session = show.sessions[0] || show.startTime;

    const tags = (show.tags || []).map(function (tag) {
        return '<span class="syzm-vtag syzm-vtag--soft">' + syzmEscape(tag) + '</span>';
    }).join('');

    const relatedHtml = result.data.related.length
        ? '<section class="syzm-block"><h3 class="syzm-block__title">同类推荐</h3>'
            + '<div class="syzm-vlist" style="padding:0">' + result.data.related.map(syzmDetailVcardHtml).join('') + '</div></section>'
        : '';

    box.innerHTML = ''
        + '<img class="syzm-detail__poster" src="' + show.poster + '" alt="' + syzmEscape(show.name) + '">'
        + '<section class="syzm-detail__info">'
        + '  <h2 class="syzm-detail__name">' + syzmEscape(show.name) + '</h2>'
        + '  <div class="syzm-detail__tags">' + tags + '</div>'
        + '  <div class="syzm-detail__price">' + syzmMoney(show.minPrice) + '<span> 起</span></div>'
        + '  <div class="syzm-detail__meta">'
        + '    <div class="syzm-detail__row">'
        + '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>'
        + '      <span>' + syzmEscape(show.startTime) + '</span> · 时长 ' + syzmEscape(show.duration)
        + '    </div>'
        + '    <div class="syzm-detail__row">'
        + '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>'
        + '      <span>' + syzmEscape(show.city) + ' | ' + syzmEscape(show.venue) + '</span>'
        + '    </div>'
        + '    <div class="syzm-detail__row">'
        + '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>'
        + '      <span>' + show.views + '</span> 次浏览 · 状态：<span>' + syzmEscape(show.status) + '</span>'
        + '    </div>'
        + '  </div>'
        + '</section>'
        + '<section class="syzm-block">'
        + '  <h3 class="syzm-block__title">选择场次</h3>'
        + '  <div class="syzm-options" id="syzmSessions">'
        + show.sessions.map(function (session, index) {
            return '<button type="button" class="syzm-option' + (index === 0 ? ' is-active' : '') + '"'
                + ' data-syzm-session="' + syzmEscape(session) + '">' + syzmEscape(session) + '</button>';
        }).join('')
        + '  </div>'
        + '</section>'
        + '<section class="syzm-block">'
        + '  <h3 class="syzm-block__title">选择票价</h3>'
        + '  <div class="syzm-options" id="syzmPrices">'
        + show.priceList.map(function (price) {
            return '<button type="button" class="syzm-option" data-syzm-price="' + price + '">' + syzmMoney(price) + '</button>';
        }).join('')
        + '  </div>'
        + '</section>'
        + '<div class="syzm-tabs">'
        + '  <div class="syzm-tab is-active" data-syzm-dtab="desc">演出详情</div>'
        + '  <div class="syzm-tab" data-syzm-dtab="notice">购票须知</div>'
        + '</div>'
        + '<div class="syzm-panel is-active" data-syzm-dpanel="desc" style="padding:10px 12px">'
        + '  <div class="syzm-block" style="margin:0"><p class="syzm-block__text">' + syzmEscape(show.desc) + '</p></div>'
        + '</div>'
        + '<div class="syzm-panel" data-syzm-dpanel="notice" style="padding:10px 12px">'
        + '  <div class="syzm-block" style="margin:0"><p class="syzm-block__text">' + syzmEscape(show.notice).replace(/\n/g, '<br>') + '</p></div>'
        + '</div>'
        + relatedHtml;

    syzmBindOptions();
    syzmBindDetailTabs();
    syzmBindFavorite();
    syzmBindShare();
}

/** 同类推荐竖向卡片（精简版，无分类映射） */
function syzmDetailVcardHtml(show) {
    const tags = (show.tags || []).slice(0, 2).map(function (tag, index) {
        const cls = index === 0 ? 'syzm-vtag--pink' : 'syzm-vtag--soft';
        return '<span class="syzm-vtag ' + cls + '">' + syzmEscape(tag) + '</span>';
    }).join('');
    const date = String(show.startTime || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    const dateText = date ? date[1] + '.' + date[2] + '.' + date[3] : show.startTime;
    return ''
        + '<a class="syzm-vcard" href="detail.html?id=' + show.id + '">'
        + '  <div class="syzm-vcard__poster"><img src="' + show.poster + '" alt="' + syzmEscape(show.name) + '" loading="lazy"></div>'
        + '  <div class="syzm-vcard__body">'
        + '    <div class="syzm-vcard__top">'
        + '      <h3 class="syzm-vcard__name">' + syzmEscape(show.name) + '</h3>'
        + '      <span class="syzm-vcard__price">' + syzmMoney(show.minPrice) + '<span> 起</span></span>'
        + '    </div>'
        + '    <p class="syzm-vcard__date">' + dateText + '</p>'
        + '    <p class="syzm-vcard__venue">' + syzmEscape(show.city) + ' | ' + syzmEscape(show.venue) + '</p>'
        + '    <div class="syzm-vcard__tags">' + tags + '</div>'
        + '  </div>'
        + '</a>';
}

/** 详情 / 须知 tab 切换 */
function syzmBindDetailTabs() {
    document.querySelectorAll('[data-syzm-dtab]').forEach(function (tab) {
        tab.addEventListener('click', function () {
            const key = tab.getAttribute('data-syzm-dtab');
            document.querySelectorAll('[data-syzm-dtab]').forEach(function (t) {
                t.classList.toggle('is-active', t === tab);
            });
            document.querySelectorAll('[data-syzm-dpanel]').forEach(function (panel) {
                panel.classList.toggle('is-active', panel.getAttribute('data-syzm-dpanel') === key);
            });
        });
    });
}

/** 场次与票价选择 */
function syzmBindOptions() {
    const sessionBox = document.getElementById('syzmSessions');
    const priceBox = document.getElementById('syzmPrices');
    if (!sessionBox || !priceBox) {
        return;
    }
    sessionBox.querySelectorAll('[data-syzm-session]').forEach(function (button) {
        button.addEventListener('click', function () {
            sessionBox.querySelectorAll('.syzm-option').forEach(function (item) {
                item.classList.toggle('is-active', item === button);
            });
            syzmDetailState.session = button.getAttribute('data-syzm-session');
        });
    });
    priceBox.querySelectorAll('[data-syzm-price]').forEach(function (button) {
        button.addEventListener('click', function () {
            priceBox.querySelectorAll('.syzm-option').forEach(function (item) {
                item.classList.toggle('is-active', item === button);
            });
            syzmDetailState.price = Number(button.getAttribute('data-syzm-price'));
            document.getElementById('syzmSelectedPrice').textContent = syzmMoney(syzmDetailState.price);
            document.getElementById('syzmBuyBtn').disabled = false;
        });
    });

    document.getElementById('syzmBuyBtn').addEventListener('click', function () {
        if (!syzmDetailState.price) {
            syzmToast('请先选择票价');
            return;
        }
        if (!syzmAuth.isLogin()) {
            syzmToast('登录后才能购票');
            setTimeout(function () {
                location.href = 'login.html?redirect=' + encodeURIComponent('detail.html?id=' + syzmDetailState.showId);
            }, 700);
            return;
        }
        location.href = 'order.html?id=' + syzmDetailState.showId
            + '&price=' + syzmDetailState.price
            + '&session=' + encodeURIComponent(syzmDetailState.session);
    });
}

/** 收藏按钮（本地存储，心形填充态） */
function syzmBindFavorite() {
    const button = document.getElementById('syzmFavBtn');
    if (!button) {
        return;
    }
    const showId = syzmDetailState.showId;
    function refresh() {
        button.classList.toggle('is-active', syzmIsFavorite(showId));
    }
    refresh();
    button.addEventListener('click', function () {
        const added = syzmToggleFavorite(showId);
        refresh();
        syzmToast(added ? '已加入收藏' : '已取消收藏');
    });
}

/** 分享按钮 */
function syzmBindShare() {
    const button = document.getElementById('syzmShareBtn');
    if (!button) {
        return;
    }
    button.addEventListener('click', function () {
        syzmToast('链接已复制，快去分享给好友吧');
    });
}

document.addEventListener('DOMContentLoaded', async function () {
    if (!syzmDetailState.showId) {
        document.getElementById('syzmDetail').innerHTML = syzmEmptyHtml('参数错误', '请从演出列表进入详情页');
        return;
    }
    const result = await syzmApi.getShowDetail(syzmDetailState.showId);
    if (result.code !== 0) {
        document.getElementById('syzmDetail').innerHTML = syzmEmptyHtml('演出不存在', result.message);
        return;
    }
    syzmRenderDetail(result);
});
