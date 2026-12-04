/* ============================================================
   文件：js/list.js
   说明：演出列表页（sticky 筛选栏 + 下拉筛选 + 分页 + 数据渲染）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

const syzmListState = {
    page: 1,
    size: 5,
    categoryId: Number(syzmQuery('categoryId', 0)),
    sort: syzmQuery('sort', 'hot'),
    time: 'all',
    pages: 1,
    total: 0
};

/** 分类 id -> 名称 映射 */
let syzmCategoryMap = {};

function syzmFormatDate(value) {
    const text = String(value || '');
    const m = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? m[1] + '.' + m[2] + '.' + m[3] : text;
}

function syzmRating(show) {
    const score = 7.5 + (Number(show.id) * 0.37) % 2.4;
    return Math.min(9.9, score).toFixed(1);
}

/** 大麦竖向卡片 HTML */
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

/** 关闭所有下拉 */
function syzmCloseDropdown() {
    const dropdown = document.getElementById('syzmFilterDropdown');
    const bar = document.getElementById('syzmFilterBar');
    if (dropdown) {
        dropdown.classList.remove('is-open');
    }
    if (bar) {
        bar.querySelectorAll('[data-syzm-filter]').forEach(function (i) {
            i.classList.remove('is-open');
        });
    }
}

/** 渲染筛选下拉（type = cat | time） */
function syzmRenderDropdown(type, categories) {
    const dropdown = document.getElementById('syzmFilterDropdown');
    const bar = document.getElementById('syzmFilterBar');
    if (!dropdown || !bar) {
        return;
    }
    const isOpen = dropdown.classList.contains('is-open') && dropdown.getAttribute('data-type') === type;
    if (isOpen) {
        syzmCloseDropdown();
        return;
    }
    syzmCloseDropdown();

    let items = [];
    if (type === 'cat') {
        items = [{ id: 0, name: '全部' }].concat(categories.map(function (c) {
            return { id: c.id, name: c.name };
        }));
        dropdown.innerHTML = items.map(function (it) {
            return '<div class="syzm-filter-dropdown__item' + (Number(it.id) === syzmListState.categoryId ? ' is-active' : '') + '" data-syzm-cat="' + it.id + '">' + syzmEscape(it.name) + '</div>';
        }).join('');
        dropdown.querySelectorAll('[data-syzm-cat]').forEach(function (opt) {
            opt.addEventListener('click', function () {
                syzmListState.categoryId = Number(opt.getAttribute('data-syzm-cat'));
                syzmListState.page = 1;
                const catBtn = document.getElementById('syzmFilterCat');
                if (catBtn) {
                    catBtn.firstChild.textContent = (syzmCategoryMap[syzmListState.categoryId] || '全部') + ' ';
                }
                const title = document.getElementById('syzmListTitle');
                if (title) {
                    title.textContent = syzmCategoryMap[syzmListState.categoryId] || '全部演出';
                }
                syzmCloseDropdown();
                syzmLoadShows();
            });
        });
    } else {
        const timeOpts = [
            { key: 'all', name: '全部时间' },
            { key: 'today', name: '今天' },
            { key: 'weekend', name: '本周末' }
        ];
        dropdown.innerHTML = timeOpts.map(function (it) {
            return '<div class="syzm-filter-dropdown__item' + (it.key === syzmListState.time ? ' is-active' : '') + '" data-syzm-time="' + it.key + '">' + it.name + '</div>';
        }).join('');
        dropdown.querySelectorAll('[data-syzm-time]').forEach(function (opt) {
            opt.addEventListener('click', function () {
                syzmListState.time = opt.getAttribute('data-syzm-time');
                syzmListState.page = 1;
                syzmListState.sort = syzmListState.time === 'all' ? 'hot' : 'time';
                const timeBtn = document.getElementById('syzmFilterTime');
                if (timeBtn) {
                    timeBtn.firstChild.textContent = opt.textContent + ' ';
                }
                document.querySelectorAll('[data-syzm-sort]').forEach(function (s) {
                    s.classList.toggle('is-active', s.getAttribute('data-syzm-sort') === syzmListState.sort);
                });
                syzmCloseDropdown();
                syzmLoadShows();
            });
        });
    }
    dropdown.setAttribute('data-type', type);
    dropdown.classList.add('is-open');
    bar.querySelector('[data-syzm-filter="' + type + '"]').classList.add('is-open');
}

/** 绑定筛选栏 */
function syzmBindFilter(categories) {
    const bar = document.getElementById('syzmFilterBar');
    if (!bar) {
        return;
    }
    bar.querySelectorAll('[data-syzm-filter]').forEach(function (item) {
        item.addEventListener('click', function (event) {
            event.stopPropagation();
            syzmRenderDropdown(item.getAttribute('data-syzm-filter'), categories);
        });
    });
    bar.querySelectorAll('[data-syzm-sort]').forEach(function (item) {
        item.addEventListener('click', function () {
            syzmCloseDropdown();
            syzmListState.sort = item.getAttribute('data-syzm-sort');
            syzmListState.page = 1;
            bar.querySelectorAll('[data-syzm-sort]').forEach(function (i) {
                i.classList.toggle('is-active', i === item);
            });
            syzmLoadShows();
        });
    });
    document.addEventListener('click', syzmCloseDropdown);
}

/** 渲染分页按钮 */
function syzmRenderPager() {
    const pager = document.getElementById('syzmPager');
    if (!pager) {
        return;
    }
    let html = '<span class="syzm-pager__info">共 ' + syzmListState.total + ' 场 · ' + syzmListState.pages + ' 页</span>';
    if (syzmListState.pages > 1) {
        html += '<button type="button" data-syzm-page="' + (syzmListState.page - 1) + '"'
            + (syzmListState.page === 1 ? ' disabled' : '') + '>上一页</button>';
        for (let i = 1; i <= syzmListState.pages; i++) {
            html += '<button type="button" data-syzm-page="' + i + '"'
                + (i === syzmListState.page ? ' class="is-active"' : '') + '>' + i + '</button>';
        }
        html += '<button type="button" data-syzm-page="' + (syzmListState.page + 1) + '"'
            + (syzmListState.page === syzmListState.pages ? ' disabled' : '') + '>下一页</button>';
    }
    pager.innerHTML = html;
    pager.querySelectorAll('[data-syzm-page]').forEach(function (button) {
        button.addEventListener('click', function () {
            const page = Number(button.getAttribute('data-syzm-page'));
            if (page < 1 || page > syzmListState.pages || page === syzmListState.page) {
                return;
            }
            syzmListState.page = page;
            syzmLoadShows();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

/** 加载列表数据 */
async function syzmLoadShows() {
    const box = document.getElementById('syzmList');
    if (!box) {
        return;
    }
    box.innerHTML = '<div class="syzm-loading">加载中</div>';
    const result = await syzmApi.getShows({
        page: syzmListState.page,
        size: syzmListState.size,
        categoryId: syzmListState.categoryId,
        sort: syzmListState.sort
    });
    const data = result.data;
    syzmListState.pages = data.pages;
    syzmListState.total = data.total;
    box.innerHTML = data.list.length
        ? data.list.map(syzmVcardHtml).join('')
        : syzmEmptyHtml('暂无演出', '换个分类看看吧');
    syzmRenderPager();
}

document.addEventListener('DOMContentLoaded', async function () {
    const categoryResult = await syzmApi.getCategories();
    (categoryResult.data || []).forEach(function (cat) {
        syzmCategoryMap[cat.id] = cat.name;
    });

    const title = document.getElementById('syzmListTitle');
    if (title) {
        title.textContent = syzmCategoryMap[syzmListState.categoryId] || '全部演出';
    }
    if (syzmListState.categoryId > 0) {
        const catBtn = document.getElementById('syzmFilterCat');
        if (catBtn) {
            catBtn.firstChild.textContent = (syzmCategoryMap[syzmListState.categoryId] || '全部分类') + ' ';
        }
    }
    // 同步排序激活态
    document.querySelectorAll('[data-syzm-sort]').forEach(function (s) {
        s.classList.toggle('is-active', s.getAttribute('data-syzm-sort') === syzmListState.sort);
    });

    syzmBindFilter(categoryResult.data || []);
    await syzmLoadShows();
});
