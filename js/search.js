/* ============================================================
   文件：js/search.js
   说明：搜索结果页（关键词过滤、搜索历史、结果渲染）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

const syzmSearchState = {
    keyword: syzmQuery('kw', ''),
    timer: null
};

/** 渲染搜索历史 */
function syzmRenderHistory() {
    const box = document.getElementById('syzmHistoryBox');
    const section = document.getElementById('syzmHistorySec');
    if (!box) {
        return;
    }
    const history = syzmGetHistory();
    section.style.display = history.length ? '' : 'none';
    box.innerHTML = history.map(function (keyword) {
        return '<button type="button" class="syzm-chip" data-syzm-history="' + syzmEscape(keyword) + '">' + syzmEscape(keyword) + '</button>';
    }).join('');
    box.querySelectorAll('[data-syzm-history]').forEach(function (chip) {
        chip.addEventListener('click', function () {
            document.getElementById('syzmSearchInput').value = chip.getAttribute('data-syzm-history');
            syzmDoSearch();
        });
    });
}

/** 执行搜索（调用 /api/search 接口） */
async function syzmDoSearch() {
    const input = document.getElementById('syzmSearchInput');
    const resultBox = document.getElementById('syzmSearchResult');
    const countBox = document.getElementById('syzmSearchCount');
    syzmSearchState.keyword = input.value.trim();

    resultBox.innerHTML = '<div class="syzm-loading">搜索中</div>';
    const result = await syzmApi.searchShows(syzmSearchState.keyword, 1, 10);
    const data = result.data;
    if (syzmSearchState.keyword) {
        syzmSaveHistory(syzmSearchState.keyword);
    }
    syzmRenderHistory();
    countBox.textContent = '共 ' + data.total + ' 条';
    resultBox.innerHTML = data.list.length
        ? data.list.map(syzmShowListCardHtml).join('')
        : syzmEmptyHtml('没有找到相关演出', '换个关键词试试，例如「演唱会」「话剧」');
}

/** 输入即时过滤（防抖） */
function syzmBindLiveFilter() {
    const input = document.getElementById('syzmSearchInput');
    input.addEventListener('input', function () {
        clearTimeout(syzmSearchState.timer);
        syzmSearchState.timer = setTimeout(function () {
            syzmDoSearch();
        }, 300);
    });
    input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
            clearTimeout(syzmSearchState.timer);
            syzmDoSearch();
        }
    });
    document.getElementById('syzmSearchBtn').addEventListener('click', function () {
        clearTimeout(syzmSearchState.timer);
        syzmDoSearch();
    });
    document.getElementById('syzmClearHistory').addEventListener('click', function () {
        localStorage.removeItem(SYZM_HISTORY_KEY);
        syzmRenderHistory();
        syzmToast('已清空搜索历史');
    });
}

document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('syzmSearchInput').value = syzmSearchState.keyword;
    syzmRenderHistory();
    syzmBindLiveFilter();
    syzmDoSearch();
});
