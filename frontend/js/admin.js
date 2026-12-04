/* ============================================================
   文件：js/admin.js
   说明：管理后台（仪表盘图表、演出 / 分类 / 用户三个实体的增删改查、搜索、分页、鉴权）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

const syzmAdminState = {
    showPage: 1,
    showPages: 1,
    showKw: '',
    categoryPage: 1,
    categoryPages: 1,
    categoryKw: '',
    userPage: 1,
    userPages: 1,
    userKw: '',
    editingId: 0
};

/** 渲染分页条：上一页 / 当前页 / 下一页，回调传入目标页码 */
function syzmRenderPager(pager, data, onGo) {
    if (!pager) {
        return;
    }
    let pagerHtml = '<button type="button" data-syzm-page="' + (data.page - 1) + '"' + (data.page <= 1 ? ' disabled' : '') + '>上一页</button>';
    pagerHtml += '<span class="syzm-pager__info">' + data.page + ' / ' + data.pages + ' 页</span>';
    pagerHtml += '<button type="button" data-syzm-page="' + (data.page + 1) + '"' + (data.page >= data.pages ? ' disabled' : '') + '>下一页</button>';
    pager.innerHTML = pagerHtml;
    pager.querySelectorAll('[data-syzm-page]').forEach(function (button) {
        button.addEventListener('click', function () {
            const page = Number(button.getAttribute('data-syzm-page'));
            if (page < 1 || page > data.pages) {
                return;
            }
            onGo(page);
        });
    });
}

/* ---------- 鉴权拦截 ---------- */
function syzmAdminGuard() {
    if (!syzmAuth.isLogin() || !syzmAuth.isAdmin()) {
        syzmToast('请先使用管理员账号登录');
        setTimeout(function () {
            location.replace('login.html?redirect=admin.html');
        }, 600);
        return false;
    }
    return true;
}

/* ---------- Tab 切换 ---------- */
function syzmBindAdminTabs() {
    const tabs = document.querySelectorAll('[data-syzm-tab]');
    const panels = document.querySelectorAll('[data-syzm-panel]');
    const titleMap = { dash: '仪表盘', shows: '演出管理', categories: '分类管理', orders: '订单管理', users: '用户管理' };
    const titleEl = document.getElementById('syzmPageTitle');
    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            const name = tab.getAttribute('data-syzm-tab');
            tabs.forEach(function (item) {
                item.classList.toggle('is-active', item === tab);
            });
            panels.forEach(function (panel) {
                panel.classList.toggle('is-active', panel.getAttribute('data-syzm-panel') === name);
            });
            if (titleEl && titleMap[name]) {
                titleEl.textContent = titleMap[name];
            }
        });
    });
}

/* ---------- 图表绘制（canvas 原生绘制，无第三方库） ---------- */
function syzmPrepareCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 320;
    const height = Number(canvas.getAttribute('height')) || 150;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const context = canvas.getContext('2d');
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);
    return { context: context, width: width, height: height };
}

/** 柱状图：各分类演出数量 */
function syzmDrawBarChart(canvas, data) {
    if (!canvas) {
        return;
    }
    const view = syzmPrepareCanvas(canvas);
    const context = view.context;
    const padding = { top: 16, right: 12, bottom: 26, left: 28 };
    const chartWidth = view.width - padding.left - padding.right;
    const chartHeight = view.height - padding.top - padding.bottom;
    const maxValue = Math.max.apply(null, data.map(function (item) { return item.count; }).concat([1]));

    context.strokeStyle = '#f0f0f0';
    context.fillStyle = '#bbb';
    context.font = '10px "Microsoft YaHei"';
    for (let i = 0; i <= 4; i++) {
        const y = padding.top + chartHeight - (chartHeight / 4) * i;
        context.beginPath();
        context.moveTo(padding.left, y);
        context.lineTo(view.width - padding.right, y);
        context.stroke();
        context.fillText(String(Math.round((maxValue / 4) * i)), 4, y + 3);
    }

    const barWidth = Math.min(26, chartWidth / data.length - 12);
    data.forEach(function (item, index) {
        const slot = chartWidth / data.length;
        const x = padding.left + slot * index + (slot - barWidth) / 2;
        const barHeight = (item.count / maxValue) * chartHeight;
        const y = padding.top + chartHeight - barHeight;
        const gradient = context.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, '#ff7875');
        gradient.addColorStop(1, '#ff4d4f');
        context.fillStyle = gradient;
        context.fillRect(x, y, barWidth, barHeight);

        context.fillStyle = '#666';
        context.textAlign = 'center';
        context.fillText(String(item.count), x + barWidth / 2, y - 4);
        context.fillStyle = '#999';
        context.fillText(item.name.slice(0, 3), x + barWidth / 2, view.height - 8);
        context.textAlign = 'left';
    });
}

/** 折线图：近 7 天订单量 */
function syzmDrawLineChart(canvas, data) {
    if (!canvas) {
        return;
    }
    const view = syzmPrepareCanvas(canvas);
    const context = view.context;
    const padding = { top: 16, right: 12, bottom: 26, left: 28 };
    const chartWidth = view.width - padding.left - padding.right;
    const chartHeight = view.height - padding.top - padding.bottom;
    const maxValue = Math.max.apply(null, data.map(function (item) { return item.count; }).concat([1]));
    const stepX = chartWidth / Math.max(1, data.length - 1);

    context.strokeStyle = '#f0f0f0';
    context.fillStyle = '#bbb';
    context.font = '10px "Microsoft YaHei"';
    for (let i = 0; i <= 4; i++) {
        const y = padding.top + chartHeight - (chartHeight / 4) * i;
        context.beginPath();
        context.moveTo(padding.left, y);
        context.lineTo(view.width - padding.right, y);
        context.stroke();
        context.fillText(String(Math.round((maxValue / 4) * i)), 4, y + 3);
    }

    const points = data.map(function (item, index) {
        return {
            x: padding.left + stepX * index,
            y: padding.top + chartHeight - (item.count / maxValue) * chartHeight
        };
    });

    const area = context.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
    area.addColorStop(0, 'rgba(255,77,79,0.28)');
    area.addColorStop(1, 'rgba(255,77,79,0.02)');
    context.beginPath();
    context.moveTo(points[0].x, padding.top + chartHeight);
    points.forEach(function (point) {
        context.lineTo(point.x, point.y);
    });
    context.lineTo(points[points.length - 1].x, padding.top + chartHeight);
    context.closePath();
    context.fillStyle = area;
    context.fill();

    context.beginPath();
    points.forEach(function (point, index) {
        if (index === 0) {
            context.moveTo(point.x, point.y);
        } else {
            context.lineTo(point.x, point.y);
        }
    });
    context.strokeStyle = '#ff4d4f';
    context.lineWidth = 2;
    context.stroke();

    points.forEach(function (point, index) {
        context.beginPath();
        context.arc(point.x, point.y, 3, 0, Math.PI * 2);
        context.fillStyle = '#fff';
        context.fill();
        context.strokeStyle = '#ff4d4f';
        context.lineWidth = 2;
        context.stroke();

        context.fillStyle = '#999';
        context.font = '10px "Microsoft YaHei"';
        context.textAlign = 'center';
        context.fillText(data[index].date, point.x, view.height - 8);
        context.fillStyle = '#666';
        context.fillText(String(data[index].count), point.x, point.y - 8);
        context.textAlign = 'left';
    });
}

/* ---------- 仪表盘 ---------- */
async function syzmLoadDashboard() {
    const result = await syzmApi.getStats();
    const data = result.data;
    document.getElementById('syzmTotalShows').textContent = data.totals.shows;
    document.getElementById('syzmTotalOrders').textContent = data.totals.orders;
    document.getElementById('syzmTotalUsers').textContent = data.totals.users;
    document.getElementById('syzmTotalAmount').textContent = (data.totals.amount / 1000).toFixed(1) + 'k';
    syzmDrawBarChart(document.getElementById('syzmChartCategory'), data.categoryStats);
    syzmDrawLineChart(document.getElementById('syzmChartTrend'), data.trend);
}

/* ---------- 演出管理 ---------- */
async function syzmLoadShows() {
    const tbody = document.getElementById('syzmShowTable');
    const pager = document.getElementById('syzmShowPager');
    tbody.innerHTML = '<tr><td colspan="6">加载中</td></tr>';
    const result = await syzmApi.adminListShows({
        page: syzmAdminState.showPage,
        size: 5,
        kw: syzmAdminState.showKw
    });
    if (result.code !== 0) {
        tbody.innerHTML = '<tr><td colspan="6">' + syzmEscape(result.message) + '</td></tr>';
        pager.innerHTML = '';
        return;
    }
    const data = result.data;
    syzmAdminState.showPages = data.pages;
    const categories = (await syzmApi.getCategories()).data;
    tbody.innerHTML = data.list.length ? data.list.map(function (show) {
        const category = categories.find(function (item) {
            return item.id === show.categoryId;
        });
        return ''
            + '<tr>'
            + '  <td>' + show.id + '</td>'
            + '  <td title="' + syzmEscape(show.name) + '">' + syzmEscape(show.name.slice(0, 10)) + '…</td>'
            + '  <td>' + syzmEscape(category ? category.name : '未分类') + '</td>'
            + '  <td>' + syzmEscape(show.startTime.slice(0, 10)) + '</td>'
            + '  <td>' + syzmMoney(show.minPrice) + '</td>'
            + '  <td>'
            + '    <span class="syzm-link" data-syzm-edit="' + show.id + '">编辑</span>'
            + '    <span class="syzm-link syzm-link--danger" data-syzm-del="' + show.id + '">删除</span>'
            + '  </td>'
            + '</tr>';
    }).join('') : '<tr><td colspan="6">暂无数据</td></tr>';

    tbody.querySelectorAll('[data-syzm-edit]').forEach(function (item) {
        item.addEventListener('click', function () {
            syzmOpenShowModal(Number(item.getAttribute('data-syzm-edit')), data.list);
        });
    });
    tbody.querySelectorAll('[data-syzm-del]').forEach(function (item) {
        item.addEventListener('click', async function () {
            if (!confirm('确定删除该演出吗？删除后前台将不再展示。')) {
                return;
            }
            const delResult = await syzmApi.adminDeleteShow(item.getAttribute('data-syzm-del'));
            syzmToast(delResult.message);
            await syzmLoadShows();
            await syzmLoadDashboard();
        });
    });

    syzmRenderPager(pager, data, function (page) {
        syzmAdminState.showPage = page;
        syzmLoadShows();
    });
}

/** 打开新增 / 编辑弹窗 */
async function syzmOpenShowModal(id, list) {
    const modal = document.getElementById('syzmShowModal');
    const categories = (await syzmApi.getCategories()).data;
    document.getElementById('syzmFormCategory').innerHTML = categories.map(function (category) {
        return '<option value="' + category.id + '">' + syzmEscape(category.name) + '</option>';
    }).join('');

    syzmAdminState.editingId = id || 0;
    const show = id ? (list || []).find(function (item) {
        return item.id === id;
    }) : null;
    document.getElementById('syzmModalTitle').textContent = id ? '编辑演出' : '新增演出';
    document.getElementById('syzmFormName').value = show ? show.name : '';
    document.getElementById('syzmFormCategory').value = show ? show.categoryId : categories[0].id;
    document.getElementById('syzmFormCity').value = show ? show.city : '大连';
    document.getElementById('syzmFormVenue').value = show ? show.venue : '';
    document.getElementById('syzmFormTime').value = show ? show.startTime : '';
    document.getElementById('syzmFormPrice').value = show ? show.minPrice : '';
    document.getElementById('syzmFormStatus').value = show ? show.status : '售票中';
    modal.classList.add('is-open');
}

function syzmBindShowForm() {
    const modal = document.getElementById('syzmShowModal');
    document.getElementById('syzmModalCancel').addEventListener('click', function () {
        modal.classList.remove('is-open');
    });
    modal.addEventListener('click', function (event) {
        if (event.target === modal) {
            modal.classList.remove('is-open');
        }
    });
    document.getElementById('syzmShowForm').addEventListener('submit', async function (event) {
        event.preventDefault();
        const name = document.getElementById('syzmFormName').value.trim();
        const venue = document.getElementById('syzmFormVenue').value.trim();
        const time = document.getElementById('syzmFormTime').value.trim();
        const price = Number(document.getElementById('syzmFormPrice').value);
        if (!name || !venue || !time || !price) {
            syzmToast('请完整填写名称、场馆、时间与票价');
            return;
        }
        const result = await syzmApi.adminSaveShow({
            data: {
                id: syzmAdminState.editingId || undefined,
                name: name,
                categoryId: Number(document.getElementById('syzmFormCategory').value),
                city: document.getElementById('syzmFormCity').value.trim() || '大连',
                venue: venue,
                startTime: time,
                minPrice: price,
                status: document.getElementById('syzmFormStatus').value
            }
        });
        syzmToast(result.message);
        if (result.code === 0) {
            modal.classList.remove('is-open');
            await syzmLoadShows();
            await syzmLoadDashboard();
        }
    });
    document.getElementById('syzmAddShow').addEventListener('click', function () {
        syzmOpenShowModal(0, []);
    });
    document.getElementById('syzmShowSearch').addEventListener('input', function (event) {
        syzmAdminState.showKw = event.target.value.trim();
        syzmAdminState.showPage = 1;
        clearTimeout(syzmAdminState.timer);
        syzmAdminState.timer = setTimeout(syzmLoadShows, 300);
    });
}

/* ---------- 分类管理 ---------- */
async function syzmLoadCategories() {
    const tbody = document.getElementById('syzmCategoryTable');
    const pager = document.getElementById('syzmCategoryPager');
    tbody.innerHTML = '<tr><td colspan="4">加载中</td></tr>';
    const result = await syzmApi.adminListCategories({
        page: syzmAdminState.categoryPage,
        size: 5,
        kw: syzmAdminState.categoryKw
    });
    if (result.code !== 0) {
        tbody.innerHTML = '<tr><td colspan="4">' + syzmEscape(result.message) + '</td></tr>';
        if (pager) {
            pager.innerHTML = '';
        }
        return;
    }
    const data = result.data;
    if (!data.list.length && syzmAdminState.categoryPage > 1) {
        syzmAdminState.categoryPage = data.pages;
        return syzmLoadCategories();
    }
    syzmAdminState.categoryPages = data.pages;
    tbody.innerHTML = data.list.length ? data.list.map(function (category) {
        return ''
            + '<tr>'
            + '  <td>' + category.id + '</td>'
            + '  <td>' + syzmEscape(category.name) + '</td>'
            + '  <td><span class="syzm-badge">' + category.showCount + '</span></td>'
            + '  <td>'
            + '    <span class="syzm-link" data-syzm-cat-edit="' + category.id + '">编辑</span>'
            + '    <span class="syzm-link syzm-link--danger" data-syzm-cat-del="' + category.id + '">删除</span>'
            + '  </td>'
            + '</tr>';
    }).join('') : '<tr><td colspan="4">暂无数据</td></tr>';
    tbody.querySelectorAll('[data-syzm-cat-edit]').forEach(function (item) {
        item.addEventListener('click', function () {
            syzmOpenCategoryModal(Number(item.getAttribute('data-syzm-cat-edit')), data.list);
        });
    });
    tbody.querySelectorAll('[data-syzm-cat-del]').forEach(function (item) {
        item.addEventListener('click', async function () {
            if (!confirm('确定删除该分类吗？')) {
                return;
            }
            const delResult = await syzmApi.adminDeleteCategory(item.getAttribute('data-syzm-cat-del'));
            syzmToast(delResult.message);
            await syzmLoadCategories();
        });
    });
    syzmRenderPager(pager, data, function (page) {
        syzmAdminState.categoryPage = page;
        syzmLoadCategories();
    });
}

/* ---------- 用户管理 ---------- */
async function syzmLoadUsers() {
    const tbody = document.getElementById('syzmUserTable');
    const pager = document.getElementById('syzmUserPager');
    tbody.innerHTML = '<tr><td colspan="6">加载中</td></tr>';
    const result = await syzmApi.adminListUsers({
        page: syzmAdminState.userPage,
        size: 5,
        kw: syzmAdminState.userKw
    });
    if (result.code !== 0) {
        tbody.innerHTML = '<tr><td colspan="6">' + syzmEscape(result.message) + '</td></tr>';
        if (pager) {
            pager.innerHTML = '';
        }
        return;
    }
    const data = result.data;
    if (!data.list.length && syzmAdminState.userPage > 1) {
        syzmAdminState.userPage = data.pages;
        return syzmLoadUsers();
    }
    syzmAdminState.userPages = data.pages;
    tbody.innerHTML = data.list.length ? data.list.map(function (user) {
        return ''
            + '<tr>'
            + '  <td>' + user.id + '</td>'
            + '  <td>' + syzmEscape(user.username) + '</td>'
            + '  <td>' + syzmEscape(user.nickname) + '</td>'
            + '  <td>' + syzmEscape(user.phone) + '</td>'
            + '  <td>' + (user.role === 'admin' ? '<span class="syzm-badge">管理员</span>' : '普通用户') + '</td>'
            + '  <td>'
            + '    <span class="syzm-link" data-syzm-user-edit="' + user.id + '">编辑</span>'
            + '    <span class="syzm-link syzm-link--danger" data-syzm-user-del="' + user.id + '">删除</span>'
            + '  </td>'
            + '</tr>';
    }).join('') : '<tr><td colspan="6">暂无数据</td></tr>';
    tbody.querySelectorAll('[data-syzm-user-edit]').forEach(function (item) {
        item.addEventListener('click', function () {
            syzmOpenUserModal(Number(item.getAttribute('data-syzm-user-edit')), data.list);
        });
    });
    tbody.querySelectorAll('[data-syzm-user-del]').forEach(function (item) {
        item.addEventListener('click', async function () {
            if (!confirm('确定删除该用户吗？')) {
                return;
            }
            const delResult = await syzmApi.adminDeleteUser(item.getAttribute('data-syzm-user-del'));
            syzmToast(delResult.message);
            await syzmLoadUsers();
            await syzmLoadDashboard();
        });
    });
    syzmRenderPager(pager, data, function (page) {
        syzmAdminState.userPage = page;
        syzmLoadUsers();
    });
}

/* ---------- 分类新增 / 编辑 ---------- */
let syzmEditingCategoryId = 0;

function syzmOpenCategoryModal(id, list) {
    const category = (list || []).find(function (item) {
        return item.id === id;
    });
    syzmEditingCategoryId = id || 0;
    document.getElementById('syzmCategoryModalTitle').textContent = id ? '编辑分类' : '新增分类';
    document.getElementById('syzmCategoryName').value = category ? category.name : '';
    document.getElementById('syzmCategoryShort').value = category ? (category.short || '') : '';
    document.getElementById('syzmCategoryColor').value = category ? category.color : '#ff4d4f';
    document.getElementById('syzmCategoryModal').classList.add('is-open');
}

function syzmBindCategoryForm() {
    const modal = document.getElementById('syzmCategoryModal');
    document.getElementById('syzmAddCategory').addEventListener('click', function () {
        syzmOpenCategoryModal(0, []);
    });
    document.getElementById('syzmCategoryCancel').addEventListener('click', function () {
        modal.classList.remove('is-open');
    });
    modal.addEventListener('click', function (event) {
        if (event.target === modal) {
            modal.classList.remove('is-open');
        }
    });
    document.getElementById('syzmCategoryForm').addEventListener('submit', async function (event) {
        event.preventDefault();
        const name = document.getElementById('syzmCategoryName').value.trim();
        if (!name) {
            syzmToast('请填写分类名称');
            return;
        }
        const result = await syzmApi.adminSaveCategory({
            data: {
                id: syzmEditingCategoryId || undefined,
                name: name,
                short: document.getElementById('syzmCategoryShort').value.trim() || name.slice(0, 1),
                color: document.getElementById('syzmCategoryColor').value
            }
        });
        syzmToast(result.message);
        if (result.code === 0) {
            modal.classList.remove('is-open');
            await syzmLoadCategories();
            await syzmLoadDashboard();
        }
    });
}

/* ---------- 用户新增 / 编辑 ---------- */
let syzmEditingUserId = 0;

function syzmOpenUserModal(id, list) {
    const user = (list || []).find(function (item) {
        return item.id === id;
    });
    syzmEditingUserId = id || 0;
    document.getElementById('syzmUserModalTitle').textContent = id ? '编辑用户' : '新增用户';
    document.getElementById('syzmUserName').value = user ? user.username : '';
    document.getElementById('syzmUserNickname').value = user ? user.nickname : '';
    document.getElementById('syzmUserPhone').value = user ? user.phone : '';
    document.getElementById('syzmUserRole').value = user ? user.role : 'user';
    document.getElementById('syzmUserPassword').value = '';
    document.getElementById('syzmUserModal').classList.add('is-open');
}

function syzmBindUserForm() {
    const modal = document.getElementById('syzmUserModal');
    document.getElementById('syzmAddUser').addEventListener('click', function () {
        syzmOpenUserModal(0, []);
    });
    document.getElementById('syzmUserCancel').addEventListener('click', function () {
        modal.classList.remove('is-open');
    });
    modal.addEventListener('click', function (event) {
        if (event.target === modal) {
            modal.classList.remove('is-open');
        }
    });
    document.getElementById('syzmUserForm').addEventListener('submit', async function (event) {
        event.preventDefault();
        const result = await syzmApi.adminSaveUser({
            data: {
                id: syzmEditingUserId || undefined,
                username: document.getElementById('syzmUserName').value.trim(),
                nickname: document.getElementById('syzmUserNickname').value.trim(),
                phone: document.getElementById('syzmUserPhone').value.trim(),
                role: document.getElementById('syzmUserRole').value,
                password: document.getElementById('syzmUserPassword').value
            }
        });
        syzmToast(result.message);
        if (result.code === 0) {
            modal.classList.remove('is-open');
            await syzmLoadUsers();
            await syzmLoadDashboard();
        }
    });
}

/* ---------- 订单管理 ---------- */
async function syzmLoadOrders() {
    const tbody = document.getElementById('syzmOrderTable');
    if (!tbody) {
        return;
    }
    const keyword = document.getElementById('syzmOrderSearch').value.trim();
    tbody.innerHTML = '<tr><td colspan="9">加载中</td></tr>';
    const result = await syzmApi.adminListOrders(keyword);
    if (result.code !== 0) {
        tbody.innerHTML = '<tr><td colspan="9">' + syzmEscape(result.message) + '</td></tr>';
        return;
    }
    const list = result.data.list;
    const statusOptions = ['待付款', '已支付', '已完成', '已取消'];
    tbody.innerHTML = list.length ? list.map(function (order) {
        const options = statusOptions.map(function (s) {
            return '<option value="' + s + '"' + (order.status === s ? ' selected' : '') + '>' + s + '</option>';
        }).join('');
        return ''
            + '<tr>'
            + '  <td>' + syzmEscape(order.orderNo) + '</td>'
            + '  <td title="' + syzmEscape(order.showName) + '">' + syzmEscape(order.showName) + '</td>'
            + '  <td>' + syzmEscape(order.username) + '</td>'
            + '  <td>' + syzmMoney(order.unitPrice) + '</td>'
            + '  <td>' + order.quantity + '</td>'
            + '  <td>' + syzmMoney(order.totalAmount) + '</td>'
            + '  <td><select class="syzm-input syzm-order-status" data-syzm-order-id="' + order.id + '" style="padding:4px 8px;width:auto">' + options + '</select></td>'
            + '  <td>' + syzmEscape(order.createdAt) + '</td>'
            + '  <td><span class="syzm-link" onclick="syzmLoadOrders()">刷新</span></td>'
            + '</tr>';
    }).join('') : '<tr><td colspan="9">暂无订单</td></tr>';

    tbody.querySelectorAll('.syzm-order-status').forEach(function (select) {
        select.addEventListener('change', async function () {
            const id = select.getAttribute('data-syzm-order-id');
            const res = await syzmApi.adminUpdateOrderStatus(id, select.value);
            syzmToast(res.message);
        });
    });
}

/* ---------- 初始化 ---------- */
document.addEventListener('DOMContentLoaded', async function () {
    if (!syzmAdminGuard()) {
        return;
    }
    const currentUser = syzmAuth.getUser() || {};
    const adminUserEl = document.getElementById('syzmAdminUser');
    if (adminUserEl) {
        adminUserEl.textContent = (currentUser.nickname || currentUser.username || '管理员') + ' · 管理员';
    }
    document.getElementById('syzmAdminLogout').addEventListener('click', function () {
        syzmAuth.clear();
        location.replace('index.html');
    });
    syzmBindAdminTabs();
    syzmBindShowForm();
    syzmBindCategoryForm();
    syzmBindUserForm();

    document.getElementById('syzmCategorySearch').addEventListener('input', function (event) {
        syzmAdminState.categoryKw = event.target.value.trim();
        syzmAdminState.categoryPage = 1;
        clearTimeout(syzmAdminState.categoryTimer);
        syzmAdminState.categoryTimer = setTimeout(syzmLoadCategories, 300);
    });
    document.getElementById('syzmUserSearch').addEventListener('input', function (event) {
        syzmAdminState.userKw = event.target.value.trim();
        syzmAdminState.userPage = 1;
        clearTimeout(syzmAdminState.userTimer);
        syzmAdminState.userTimer = setTimeout(syzmLoadUsers, 300);
    });
    document.getElementById('syzmOrderSearch').addEventListener('input', function () {
        clearTimeout(syzmAdminState.timer);
        syzmAdminState.timer = setTimeout(syzmLoadOrders, 300);
    });
    document.getElementById('syzmResetData').addEventListener('click', async function () {
        if (!confirm('恢复后所有新增、修改的数据将被清除，确定继续吗？')) {
            return;
        }
        const result = await syzmApi.adminResetData();
        syzmToast(result.message);
        await syzmLoadDashboard();
        await syzmLoadShows();
        await syzmLoadCategories();
        await syzmLoadOrders();
        await syzmLoadUsers();
    });

    await syzmLoadDashboard();
    await syzmLoadShows();
    await syzmLoadCategories();
    await syzmLoadOrders();
    await syzmLoadUsers();
    window.addEventListener('resize', function () {
        syzmLoadDashboard();
    });
});
