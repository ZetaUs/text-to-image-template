<?php
/**
 * 404 页面（PHP + HTML + CSS + JS）
 *
 * 功能：
 * 1. PHP 端返回标准的 404 状态码；
 * 2. 读取用户访问的路径、来路页面，安全地传给前端展示；
 * 3. 把 404 访问记录写入 logs/404.log（不可写时静默跳过）；
 * 4. 前端根据这些信息展示文案，并提供返回上一页 / 回首页 / 自动倒计时跳转。
 *
 * 运行方式（任选其一）：
 *   - PHP 内置服务器：在本目录执行  php -S localhost:8000  ，再访问一个不存在的地址，
 *     例如  http://localhost:8000/anything-not-exist
 *   - Apache：把同目录下的 .htaccess 放到网站根目录，错误页会自动指向本文件。
 */

// 1. 告诉浏览器和搜索引擎：这是一个“找不到页面”的响应
http_response_code(404);

// 2. 收集后端信息（全部做 HTML 转义，防止 XSS）
$requestUri = isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/';
$referer    = isset($_SERVER['HTTP_REFERER']) ? $_SERVER['HTTP_REFERER'] : '';

// 来路域名（用于判断“从本站哪个页面跳过来的”）
$refererHost = '';
if ($referer !== '') {
    $refererHost = parse_url($referer, PHP_URL_HOST) ?: '';
}

// 根据来路生成一句提示文案
if ($refererHost !== '') {
    $tipText = "你从 {$refererHost} 跳过来，但目标页面已经不存在了。";
} else {
    $tipText = "你访问的地址可能被删除、改名，或者从来就没有存在过。";
}

// 3. 记录 404 访问日志（目录不可写 / 无权限时静默失败，不影响页面展示）
$logDir  = __DIR__ . '/logs';
$logFile = $logDir . '/404.log';
if (!is_dir($logDir)) {
    @mkdir($logDir, 0755, true);
}
$logLine = sprintf(
    "[%s] %s %s | Referer: %s | UA: %s | IP: %s\n",
    date('Y-m-d H:i:s'),
    $_SERVER['REQUEST_METHOD'] ?? 'GET',
    $requestUri,
    $referer ?: '-',
    $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
    $_SERVER['REMOTE_ADDR'] ?? 'unknown'
);
@file_put_contents($logFile, $logLine, FILE_APPEND | LOCK_EX);

// 回首页的相对路径（部署时可改成自己的首页地址）
$homeUrl = 'index.php';
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- 告诉搜索引擎不要收录这个 404 页面 -->
    <meta name="robots" content="noindex, nofollow">
    <title>404 - 页面找不到了</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>

    <!-- 漂浮背景粒子（由 JS 生成） -->
    <div class="bg-particles" id="bgParticles" aria-hidden="true"></div>

    <main class="error-page">

        <!-- 大标题：404，数字会随鼠标 / 触摸轻微视差移动 -->
        <div class="error-code" id="errorCode" aria-label="错误代码 404">
            <span class="digit" data-depth="20" data-scale="1">4</span>
            <span class="digit digit-zero" data-depth="10" data-scale="0.92">0</span>
            <span class="digit" data-depth="20" data-scale="1">4</span>
        </div>

        <h1 class="error-title">页面走丢啦</h1>
        <p class="error-tip"><?= htmlspecialchars($tipText, ENT_QUOTES, 'UTF-8') ?></p>

        <!-- PHP 把后端拿到的信息以 data-* 形式交给 JS -->
        <div class="error-meta"
             data-uri="<?= htmlspecialchars($requestUri, ENT_QUOTES, 'UTF-8') ?>"
             data-referer="<?= htmlspecialchars($referer, ENT_QUOTES, 'UTF-8') ?>"
             data-home="<?= htmlspecialchars($homeUrl, ENT_QUOTES, 'UTF-8') ?>">
            <p>你想访问的地址：<code><?= htmlspecialchars($requestUri, ENT_QUOTES, 'UTF-8') ?></code></p>
        </div>

        <!-- 操作按钮 -->
        <div class="error-actions">
            <button type="button" class="btn btn-primary" id="btnGoBack">返回上一页</button>
            <a class="btn btn-secondary" href="<?= htmlspecialchars($homeUrl, ENT_QUOTES, 'UTF-8') ?>">回到首页</a>
        </div>

        <!-- 自动跳转倒计时（JS 控制） -->
        <p class="countdown">
            <span id="countdownNum">10</span> 秒后自动返回首页…
            <button type="button" class="link-btn" id="btnCancelCountdown">取消自动跳转</button>
        </p>

        <!-- 倒计时进度条 -->
        <div class="progress" aria-hidden="true">
            <div class="progress-bar" id="progressBar"></div>
        </div>

    </main>

    <footer class="error-footer">
        <p>HTTP 404 · Not Found</p>
    </footer>

    <script src="script.js"></script>
</body>
</html>
