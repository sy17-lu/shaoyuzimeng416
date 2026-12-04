/* ============================================================
   文件：js/common.js
   说明：全站公共交互（Toast、返回、滚动监听、返回顶部、收藏、卡片渲染）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

/** 轻提示 */
function syzmToast(message, duration) {
    let toast = document.querySelector('.syzm-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'syzm-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-show');
    clearTimeout(toast.__syzmTimer);
    toast.__syzmTimer = setTimeout(function () {
        toast.classList.remove('is-show');
    }, duration || 1600);
}

/** 金额格式化 */
function syzmMoney(value) {
    return '¥' + Number(value || 0).toLocaleString('zh-CN');
}

/** 返回上一页，无历史时回到首页 */
function syzmBindBack() {
    const backBtn = document.querySelector('[data-syzm-back]');
    if (!backBtn) {
        return;
    }
    backBtn.addEventListener('click', function () {
        if (history.length > 1) {
            history.back();
        } else {
            location.href = 'index.html';
        }
    });
}

/** 滚动监听：吸顶阴影 + 返回顶部按钮（对应评分项 8 的滚动监听效果） */
function syzmInitScrollEffects() {
    const topbar = document.querySelector('.syzm-topbar');
    const toTop = document.querySelector('.syzm-totop');
    if (!topbar && !toTop) {
        return;
    }
    window.addEventListener('scroll', function () {
        const offset = window.scrollY || document.documentElement.scrollTop;
        if (topbar) {
            topbar.classList.toggle('is-sticky', offset > 10);
        }
        if (toTop) {
            toTop.classList.toggle('is-show', offset > 320);
        }
    });
    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

/** 顶部搜索框回车 / 点击跳转搜索页，并写入本地搜索历史 */
function syzmInitSearchEntry() {
    const input = document.querySelector('.syzm-search__input');
    const button = document.querySelector('.syzm-search__btn');
    if (!input || !button) {
        return;
    }
    function goSearch() {
        const keyword = input.value.trim();
        if (!keyword) {
            syzmToast('请输入演出、歌手或场馆');
            return;
        }
        syzmSaveHistory(keyword);
        location.href = 'search.html?kw=' + encodeURIComponent(keyword);
    }
    button.addEventListener('click', goSearch);
    input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            goSearch();
        }
    });
}

/** 搜索历史（localStorage 本地存储效果） */
function syzmSaveHistory(keyword) {
    let history = [];
    try {
        history = JSON.parse(localStorage.getItem(SYZM_HISTORY_KEY) || '[]');
    } catch (error) {
        history = [];
    }
    history = history.filter(function (item) {
        return item !== keyword;
    });
    history.unshift(keyword);
    localStorage.setItem(SYZM_HISTORY_KEY, JSON.stringify(history.slice(0, 8)));
}

function syzmGetHistory() {
    try {
        return JSON.parse(localStorage.getItem(SYZM_HISTORY_KEY) || '[]');
    } catch (error) {
        return [];
    }
}

/** 收藏（localStorage 本地存储效果） */
function syzmGetFavorites() {
    try {
        return JSON.parse(localStorage.getItem(SYZM_FAV_KEY) || '[]');
    } catch (error) {
        return [];
    }
}

function syzmIsFavorite(showId) {
    return syzmGetFavorites().indexOf(Number(showId)) > -1;
}

function syzmToggleFavorite(showId) {
    const list = syzmGetFavorites();
    const id = Number(showId);
    const index = list.indexOf(id);
    if (index > -1) {
        list.splice(index, 1);
    } else {
        list.push(id);
    }
    localStorage.setItem(SYZM_FAV_KEY, JSON.stringify(list));
    return index === -1;
}

/** 渲染双列演出卡片 */
function syzmShowCardHtml(show) {
    return ''
        + '<a class="syzm-card" href="detail.html?id=' + show.id + '">'
        + '  <img class="syzm-card__poster" src="' + show.poster + '" alt="' + syzmEscape(show.name) + '" loading="lazy">'
        + '  <div class="syzm-card__body">'
        + '    <h3 class="syzm-card__name">' + syzmEscape(show.name) + '</h3>'
        + '    <p class="syzm-card__meta">' + syzmEscape(show.startTime.slice(0, 10)) + ' · ' + syzmEscape(show.city) + '</p>'
        + '    <p class="syzm-price">' + syzmMoney(show.minPrice) + '<span> 起</span></p>'
        + '  </div>'
        + '</a>';
}

/** 渲染横向列表卡片 */
function syzmShowListCardHtml(show) {
    const tags = show.tags.map(function (tag, index) {
        return '<span class="syzm-tag' + (index === 0 ? '' : ' syzm-tag--gray') + '">' + syzmEscape(tag) + '</span>';
    }).join('');
    return ''
        + '<a class="syzm-listcard" href="detail.html?id=' + show.id + '">'
        + '  <img class="syzm-listcard__img" src="' + show.poster + '" alt="' + syzmEscape(show.name) + '" loading="lazy">'
        + '  <div class="syzm-listcard__body">'
        + '    <div>'
        + '      <h3 class="syzm-listcard__name">' + syzmEscape(show.name) + '</h3>'
        + '      <p class="syzm-listcard__meta">' + syzmEscape(show.startTime) + ' · ' + syzmEscape(show.venue) + '</p>'
        + '      <div class="syzm-tags">' + tags + '</div>'
        + '    </div>'
        + '    <div class="syzm-listcard__bottom">'
        + '      <span class="syzm-price">' + syzmMoney(show.minPrice) + '<span> 起</span></span>'
        + '    </div>'
        + '  </div>'
        + '</a>';
}

/** 渲染空状态 */
function syzmEmptyHtml(title, tip) {
    return '<div class="syzm-empty"><strong>' + syzmEscape(title) + '</strong>' + syzmEscape(tip || '') + '</div>';
}

/** 通用初始化 */
document.addEventListener('DOMContentLoaded', function () {
    syzmBindBack();
    syzmInitScrollEffects();
    syzmInitSearchEntry();
});
