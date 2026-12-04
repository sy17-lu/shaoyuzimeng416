/* ============================================================
   文件：js/order.js
   说明：确认订单页（URL 传参取演出与票价，提交订单写入数据）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

const syzmOrderState = {
    showId: Number(syzmQuery('id', 0)),
    price: Number(syzmQuery('price', 0)),
    session: syzmQuery('session', ''),
    qty: 1,
    show: null
};

/** 计算并刷新应付金额 */
function syzmRefreshOrderTotal() {
    const total = syzmOrderState.price * syzmOrderState.qty;
    document.getElementById('syzmOrderTotal').textContent = '应付 ' + syzmMoney(total);
    document.querySelectorAll('[data-syzm-qty]').forEach(function (button) {
        button.disabled = (button.getAttribute('data-syzm-qty') === '-' && syzmOrderState.qty <= 1)
            || (button.getAttribute('data-syzm-qty') === '+' && syzmOrderState.qty >= 6);
    });
}

/** 渲染订单信息 */
function syzmRenderOrder(show) {
    const user = syzmAuth.getUser();
    const total = syzmOrderState.price * syzmOrderState.qty;
    const main = document.getElementById('syzmOrderMain');
    main.innerHTML = ''
        + '<section class="syzm-block">'
        + '  <h3 class="syzm-block__title">订单信息</h3>'
        + '  <div class="syzm-detail__meta">'
        + '    <p>演出：<span>' + syzmEscape(show.name) + '</span></p>'
        + '    <p>场次：<span>' + syzmEscape(syzmOrderState.session || show.sessions[0]) + '</span></p>'
        + '    <p>场馆：<span>' + syzmEscape(show.venue) + '</span></p>'
        + '    <p>票价：<span>' + syzmMoney(syzmOrderState.price) + '</span></p>'
        + '  </div>'
        + '</section>'
        + '<section class="syzm-block">'
        + '  <h3 class="syzm-block__title">购票数量</h3>'
        + '  <div class="syzm-options">'
        + '    <button type="button" class="syzm-option" data-syzm-qty="-">-</button>'
        + '    <span class="syzm-option" style="pointer-events:none" id="syzmQtyText">1 张</span>'
        + '    <button type="button" class="syzm-option" data-syzm-qty="+">+</button>'
        + '  </div>'
        + '  <p class="syzm-block__text" style="margin-top:10px">每人限购 6 张，本场演出为实名制购票。</p>'
        + '</section>'
        + '<section class="syzm-block">'
        + '  <h3 class="syzm-block__title">购票人信息</h3>'
        + '  <div class="syzm-detail__meta">'
        + '    <p>购票人：<span>' + syzmEscape(user.nickname || user.username) + '</span></p>'
        + '    <p>手机号：<span>' + syzmEscape(user.phone) + '</span></p>'
        + '  </div>'
        + '</section>';

    document.querySelectorAll('[data-syzm-qty]').forEach(function (button) {
        button.addEventListener('click', function () {
            const step = button.getAttribute('data-syzm-qty') === '+' ? 1 : -1;
            syzmOrderState.qty = Math.min(6, Math.max(1, syzmOrderState.qty + step));
            document.getElementById('syzmQtyText').textContent = syzmOrderState.qty + ' 张';
            syzmRefreshOrderTotal();
        });
    });
    syzmOrderState.total = total;
    syzmRefreshOrderTotal();
    document.getElementById('syzmSubmitOrder').disabled = false;
}

/** 提交订单 */
function syzmBindSubmit() {
    document.getElementById('syzmSubmitOrder').addEventListener('click', async function () {
        const button = document.getElementById('syzmSubmitOrder');
        const user = syzmAuth.getUser();
        button.disabled = true;
        button.textContent = '提交中';
        const result = await syzmApi.createOrder({
            showId: syzmOrderState.showId,
            price: syzmOrderState.price,
            qty: syzmOrderState.qty,
            username: user.username
        });
        if (result.code !== 0) {
            syzmToast(result.message);
            button.disabled = false;
            button.textContent = '提交订单';
            return;
        }
        syzmToast('下单成功，订单号 ' + result.data.orderNo);
        setTimeout(function () {
            location.href = 'profile.html';
        }, 1000);
    });
}

document.addEventListener('DOMContentLoaded', async function () {
    if (!syzmAuth.isLogin()) {
        location.replace('login.html?redirect=' + encodeURIComponent('detail.html?id=' + syzmOrderState.showId));
        return;
    }
    if (!syzmOrderState.showId) {
        document.getElementById('syzmOrderMain').innerHTML = syzmEmptyHtml('参数错误', '请从演出详情页选择票价后进入');
        return;
    }
    const result = await syzmApi.getShowDetail(syzmOrderState.showId);
    if (result.code !== 0) {
        document.getElementById('syzmOrderMain').innerHTML = syzmEmptyHtml('演出不存在', result.message);
        return;
    }
    const show = result.data.show;
    syzmOrderState.show = show;
    if (!syzmOrderState.price) {
        syzmOrderState.price = show.minPrice;
    }
    if (!syzmOrderState.session) {
        syzmOrderState.session = show.sessions[0];
    }
    syzmRenderOrder(show);
    syzmBindSubmit();
});
