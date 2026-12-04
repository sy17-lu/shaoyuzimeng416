/* ============================================================
   文件：js/auth.js
   说明：登录 / 注册页（图形验证码、表单校验、登录态保持）
   作者：SYZM　学号：24002120416　时间：2026-11-27
   ============================================================ */

const SYZM_CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXY3456789';
let syzmCaptchaCode = '';

/** 绘制图形验证码（canvas） */
function syzmDrawCaptcha() {
    const canvas = document.getElementById('syzmCaptchaCanvas');
    if (!canvas || !canvas.getContext) {
        return;
    }
    const context = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    syzmCaptchaCode = '';
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#f4f4f4';
    context.fillRect(0, 0, width, height);

    for (let i = 0; i < 5; i++) {
        context.beginPath();
        context.strokeStyle = 'rgba(255,77,79,' + (Math.random() * 0.4 + 0.2) + ')';
        context.moveTo(Math.random() * width, Math.random() * height);
        context.lineTo(Math.random() * width, Math.random() * height);
        context.stroke();
    }

    for (let i = 0; i < 4; i++) {
        const char = SYZM_CAPTCHA_CHARS.charAt(Math.floor(Math.random() * SYZM_CAPTCHA_CHARS.length));
        syzmCaptchaCode += char;
        context.save();
        context.translate(12 + i * 20, height / 2 + 6);
        context.rotate((Math.random() - 0.5) * 0.5);
        context.font = 'bold 20px "Microsoft YaHei"';
        context.fillStyle = 'hsl(' + Math.floor(Math.random() * 360) + ',60%,45%)';
        context.fillText(char, 0, 0);
        context.restore();
    }
}

/** 字段校验 */
function syzmSetFieldError(name, hasError) {
    const field = document.querySelector('[data-syzm-field="' + name + '"]');
    if (field) {
        field.classList.toggle('has-error', !!hasError);
    }
    return !hasError;
}

function syzmValidateLogin(values) {
    let valid = true;
    valid = syzmSetFieldError('username', !/^\w{4,16}$/.test(values.username)) && valid;
    valid = syzmSetFieldError('password', values.password.length < 6 || values.password.length > 18) && valid;
    valid = syzmSetFieldError('captcha', values.captcha.toUpperCase() !== syzmCaptchaCode) && valid;
    return valid;
}

function syzmValidateRegister(values) {
    let valid = true;
    valid = syzmSetFieldError('username', !/^\w{4,16}$/.test(values.username)) && valid;
    valid = syzmSetFieldError('phone', !/^1[3-9]\d{9}$/.test(values.phone)) && valid;
    valid = syzmSetFieldError('password', values.password.length < 6 || values.password.length > 18) && valid;
    valid = syzmSetFieldError('confirm', values.confirm !== values.password || !values.confirm) && valid;
    valid = syzmSetFieldError('captcha', values.captcha.toUpperCase() !== syzmCaptchaCode) && valid;
    return valid;
}

/** 登录提交 */
function syzmBindLogin() {
    const form = document.getElementById('syzmLoginForm');
    if (!form) {
        return;
    }
    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        const values = {
            username: document.getElementById('syzmUsername').value.trim(),
            password: document.getElementById('syzmPassword').value,
            captcha: document.getElementById('syzmCaptcha').value.trim()
        };
        if (!syzmValidateLogin(values)) {
            syzmToast('请检查表单填写');
            syzmDrawCaptcha();
            return;
        }
        const result = await syzmApi.login(values);
        if (result.code !== 0) {
            syzmToast(result.message);
            syzmDrawCaptcha();
            return;
        }
        syzmToast('登录成功');
        const redirect = syzmQuery('redirect', '');
        setTimeout(function () {
            location.replace(redirect || 'profile.html');
        }, 600);
    });
}

/** 注册提交 */
function syzmBindRegister() {
    const form = document.getElementById('syzmRegisterForm');
    if (!form) {
        return;
    }
    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        const values = {
            username: document.getElementById('syzmUsername').value.trim(),
            phone: document.getElementById('syzmPhone').value.trim(),
            password: document.getElementById('syzmPassword').value,
            confirm: document.getElementById('syzmConfirm').value,
            captcha: document.getElementById('syzmCaptcha').value.trim()
        };
        if (!syzmValidateRegister(values)) {
            syzmToast('请检查表单填写');
            syzmDrawCaptcha();
            return;
        }
        const result = await syzmApi.register(values);
        if (result.code !== 0) {
            syzmToast(result.message);
            syzmDrawCaptcha();
            return;
        }
        syzmToast('注册成功，请登录');
        setTimeout(function () {
            location.href = 'login.html';
        }, 800);
    });
}

document.addEventListener('DOMContentLoaded', function () {
    syzmDrawCaptcha();
    const canvas = document.getElementById('syzmCaptchaCanvas');
    if (canvas) {
        canvas.addEventListener('click', syzmDrawCaptcha);
    }
    syzmBindLogin();
    syzmBindRegister();
});
