/* ============================================================
   文件：js/profile.js
   说明：个人中心（登录态展示、Tab 切换、订单与收藏渲染、退出登录）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

/** 渲染用户信息 */
function syzmRenderProfile() {
    const user = syzmAuth.getUser();
    const avatar = document.getElementById('syzmAvatar');
    const nickname = document.getElementById('syzmNickname');
    const sub = document.getElementById('syzmProfileSub');
    const action = document.getElementById('syzmProfileAction');

    if (!syzmAuth.isLogin()) {
        avatar.textContent = '?';
        nickname.textContent = '欢迎来到大麦';
        sub.textContent = '登录后可查看订单与收藏';
        action.textContent = '登录';
        action.href = 'login.html';
        return;
    }
    avatar.textContent = (user.nickname || user.username).charAt(0);
    nickname.textContent = user.nickname || user.username;
    sub.textContent = '账号：' + user.username + '　' + (user.role === 'admin' ? '管理员' : '普通用户');
    action.textContent = '退出登录';
    action.href = 'javascript:;';
    action.onclick = function () {
        syzmAuth.clear();
        syzmToast('已退出登录');
        setTimeout(function () {
            location.reload();
        }, 600);
    };
}

/** 渲染订单列表 */
async function syzmRenderOrders() {
    const box = document.getElementById('syzmOrderList');
    if (!syzmAuth.isLogin()) {
        box.innerHTML = syzmEmptyHtml('登录后查看订单', '点击右上角「登录」按钮');
        return;
    }
    const user = syzmAuth.getUser();
    const result = await syzmApi.getOrders(user.username);
    const list = result.data.slice().reverse();
    document.getElementById('syzmStatOrders').textContent = list.length;
    document.getElementById('syzmStatPending').textContent = list.filter(function (order) {
        return order.status === '待付款';
    }).length;
    box.innerHTML = list.length ? list.map(function (order) {
        return ''
            + '<div class="syzm-order">'
            + '  <div class="syzm-order__top">'
            + '    <span>订单号：' + syzmEscape(order.orderNo) + '</span>'
            + '    <span class="syzm-order__status">' + syzmEscape(order.status) + '</span>'
            + '  </div>'
            + '  <h3 class="syzm-order__name">' + syzmEscape(order.showName) + '</h3>'
            + '  <p class="syzm-order__line">单价 ' + syzmMoney(order.price) + ' × ' + order.qty + ' 张</p>'
            + '  <p class="syzm-order__line">下单日期：' + syzmEscape(order.createdAt) + '</p>'
            + '  <p class="syzm-order__total">实付 ' + syzmMoney(order.amount) + '</p>'
            + '</div>';
    }).join('') : syzmEmptyHtml('暂无订单', '去首页挑一场喜欢的演出吧');
}

/** 渲染收藏列表 */
async function syzmRenderFavorites() {
    const box = document.getElementById('syzmFavList');
    const ids = syzmGetFavorites();
    document.getElementById('syzmStatFav').textContent = ids.length;
    if (!ids.length) {
        box.innerHTML = syzmEmptyHtml('还没有收藏', '在演出详情页点击「☆ 收藏」');
        return;
    }
    const result = await syzmApi.getShows({ page: 1, size: 100 });
    const list = result.data.list.filter(function (show) {
        return ids.indexOf(show.id) > -1;
    });
    box.innerHTML = list.length
        ? list.map(syzmShowListCardHtml).join('')
        : syzmEmptyHtml('收藏的演出已下架', '去列表页看看其他演出');
}

/** Tab 切换 */
function syzmBindTabs() {
    const tabs = document.querySelectorAll('[data-syzm-tab]');
    const panels = document.querySelectorAll('[data-syzm-panel]');
    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            const name = tab.getAttribute('data-syzm-tab');
            tabs.forEach(function (item) {
                item.classList.toggle('is-active', item === tab);
            });
            panels.forEach(function (panel) {
                panel.classList.toggle('is-active', panel.getAttribute('data-syzm-panel') === name);
            });
        });
    });
}

document.addEventListener('DOMContentLoaded', async function () {
    syzmRenderProfile();
    syzmBindTabs();
    await syzmRenderOrders();
    await syzmRenderFavorites();
});
