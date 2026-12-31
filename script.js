/* ============================================================
   404 页面交互脚本 script.js
   1. 生成背景漂浮粒子
   2. 大数字随鼠标 / 触摸视差移动
   3. 返回上一页 / 回首页
   4. 倒计时自动跳转（可取消，带进度条）
   5. 彩蛋：连点数字 5 次弹出小提示
   ============================================================ */

(function () {
    'use strict';

    function $(id) {
        return document.getElementById(id);
    }

    /* ---------- 1. 背景漂浮粒子 ---------- */
    function createParticles() {
        var container = $('bgParticles');
        if (!container) return;

        var count = window.innerWidth < 600 ? 18 : 32; // 小屏少一点
        for (var i = 0; i < count; i++) {
            var p = document.createElement('div');
            p.className = 'particle';

            var size = Math.random() * 6 + 2;           // 2~8px
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.left = Math.random() * 100 + '%';
            p.style.animationDuration = (Math.random() * 8 + 6) + 's';
            p.style.animationDelay = (Math.random() * 8) + 's';
            p.style.opacity = (Math.random() * 0.25 + 0.1).toFixed(2);

            container.appendChild(p);
        }
    }

    /* ---------- 2. 数字鼠标 / 触摸视差 ---------- */
    function bindParallax() {
        var digits = document.querySelectorAll('#errorCode .digit');
        if (!digits.length) return;

        function move(x, y) {
            var cx = window.innerWidth / 2;
            var cy = window.innerHeight / 2;
            // 相对中心的偏移（-1 ~ 1）
            var dx = (x - cx) / cx;
            var dy = (y - cy) / cy;

            digits.forEach(function (digit) {
                var depth = parseInt(digit.getAttribute('data-depth'), 10) || 10;
                var scale = digit.getAttribute('data-scale') || '1';
                // translate 与 scale 一起拼接，避免视差覆盖掉 0 号数字的缩放
                digit.style.transform =
                    'translate(' + (dx * depth) + 'px, ' + (dy * depth) + 'px) scale(' + scale + ')';
            });
        }

        document.addEventListener('mousemove', function (e) {
            move(e.clientX, e.clientY);
        });

        // 手机触摸滑动时同样跟随
        document.addEventListener('touchmove', function (e) {
            if (e.touches && e.touches[0]) {
                move(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });
    }

    /* ---------- 3. 返回上一页 ---------- */
    function bindGoBack(homeUrl) {
        var btn = $('btnGoBack');
        if (!btn) return;

        btn.addEventListener('click', function () {
            // 有历史记录就回退，没有就回首页
            if (window.history.length > 1) {
                window.history.back();
            } else {
                window.location.href = homeUrl;
            }
        });
    }

    /* ---------- 4. 倒计时自动跳转 ---------- */
    function bindCountdown(homeUrl) {
        var numEl = $('countdownNum');
        var bar = $('progressBar');
        var cancelBtn = $('btnCancelCountdown');
        if (!numEl) return;

        var total = 10;          // 倒计时秒数
        var remaining = total;
        var timer = null;

        function render() {
            numEl.textContent = remaining;
            if (bar) bar.style.width = (remaining / total * 100) + '%';
        }

        function tick() {
            remaining -= 1;
            if (remaining <= 0) {
                clearInterval(timer);
                window.location.href = homeUrl;
                return;
            }
            render();
        }

        render();
        timer = setInterval(tick, 1000);

        // 取消自动跳转
        if (cancelBtn) {
            cancelBtn.addEventListener('click', function () {
                clearInterval(timer);
                cancelBtn.style.display = 'none';
                if (bar) bar.style.width = '0%';
            });
        }
    }

    /* ---------- 5. 彩蛋：连点数字 5 次 ---------- */
    function bindEasterEgg() {
        var code = $('errorCode');
        if (!code) return;

        var clicks = 0;
        var resetTimer = null;

        code.addEventListener('click', function () {
            clicks += 1;
            clearTimeout(resetTimer);
            // 1.5 秒内没点够 5 次就重置计数
            resetTimer = setTimeout(function () { clicks = 0; }, 1500);

            if (clicks >= 5) {
                clicks = 0;
                alert('你找到彩蛋啦：404 只是暂时迷路，点“回到首页”就能出发 ✨');
            }
        });
    }

    /* ---------- 初始化 ---------- */
    function init() {
        // 读取 PHP（或静态 HTML）注入到页面的信息（data-* 属性）
        var meta = document.querySelector('.error-meta');
        var requestUri = meta ? meta.getAttribute('data-uri') : '';
        var referer = meta ? meta.getAttribute('data-referer') : '';
        var homeUrl = (meta && meta.getAttribute('data-home')) || 'index.php';
        console.log('[404] 请求地址:', requestUri, '| 来路:', referer || '无');

        createParticles();
        bindParallax();
        bindGoBack(homeUrl);
        bindCountdown(homeUrl);
        bindEasterEgg();
    }

    // DOM 准备好后再执行
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
