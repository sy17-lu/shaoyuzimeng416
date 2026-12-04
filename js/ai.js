/* ============================================================
   文件：js/ai.js
   说明：AI 智能选演出页（调用大模型接口，未配置密钥时本地规则兜底）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

/** 渲染推荐结果 */
function syzmRenderAiResult(data, shows) {
    const card = document.getElementById('syzmAiResultCard');
    const answer = document.getElementById('syzmAiAnswer');
    const list = document.getElementById('syzmAiShows');
    const picked = shows.filter(function (show) {
        return data.ids.indexOf(show.id) > -1;
    });

    card.style.display = '';
    answer.textContent = data.answer + (data.source === 'local' ? '' : '（由大模型生成）');
    list.innerHTML = picked.length
        ? picked.map(syzmShowListCardHtml).join('')
        : syzmEmptyHtml('暂无匹配演出', '换个说法试试');
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** 提交提问 */
async function syzmAskAi() {
    const input = document.getElementById('syzmAiInput');
    const button = document.getElementById('syzmAiSubmit');
    const question = input.value.trim();
    if (!question) {
        syzmToast('请先描述你想看的演出');
        return;
    }
    button.disabled = true;
    button.textContent = 'AI 思考中…';
    const [result, showResult] = await Promise.all([
        syzmApi.aiRecommend({ question: question }),
        syzmApi.getShows({ page: 1, size: 100 })
    ]);
    button.disabled = false;
    button.textContent = '让 AI 帮我选';
    if (result.code !== 0) {
        syzmToast(result.message);
        return;
    }
    syzmRenderAiResult(result.data, showResult.data.list);
}

/** 渲染并保存大模型配置 */
function syzmBindAiConfig() {
    const config = syzmLlm.getConfig();
    document.getElementById('syzmAiEndpoint').value = config.endpoint;
    document.getElementById('syzmAiModel').value = config.model;
    document.getElementById('syzmAiKey').value = config.apiKey;

    document.getElementById('syzmAiSaveConfig').addEventListener('click', function () {
        syzmLlm.saveConfig({
            endpoint: document.getElementById('syzmAiEndpoint').value.trim(),
            model: document.getElementById('syzmAiModel').value.trim() || 'doubao-seed-1-6',
            apiKey: document.getElementById('syzmAiKey').value.trim()
        });
        syzmToast(document.getElementById('syzmAiKey').value.trim() ? '配置已保存，可调用大模型' : '已清空密钥，将使用本地推荐');
    });
}

document.addEventListener('DOMContentLoaded', function () {
    syzmBindAiConfig();
    document.getElementById('syzmAiSubmit').addEventListener('click', syzmAskAi);
    document.querySelectorAll('[data-syzm-ask]').forEach(function (chip) {
        chip.addEventListener('click', function () {
            document.getElementById('syzmAiInput').value = chip.getAttribute('data-syzm-ask');
            syzmAskAi();
        });
    });
});
