import { FAVICON_PATH } from "./shared";
import { sharedStyles } from "./styles";

const notFoundStyles = /* css */ `
	.not-found {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 100%;
		padding: clamp(40px, 10vh, 116px) clamp(20px, 5vw, 32px) clamp(56px, 12vh, 132px);
		text-align: center;
	}

	.not-found .code {
		font-size: clamp(88px, 20vw, 176px);
		font-weight: 750;
		line-height: 0.9;
		letter-spacing: -0.04em;
		color: transparent;
		background-image: linear-gradient(180deg, #f38020, #f9b56b);
		-webkit-background-clip: text;
		background-clip: text;
	}

	.not-found h1 {
		margin: 18px 0 10px;
	}

	.not-found .lede {
		max-width: 46ch;
	}

	.not-found .actions {
		justify-content: center;
		margin-top: 28px;
	}

	.not-found code {
		word-break: break-all;
	}
`;

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function truncate(value: string, maxLength: number): string {
	return value.length > maxLength ? `${value.slice(0, maxLength)}…` : value;
}

export function notFoundPage(pathname: string): string {
	const requestedPath = escapeHtml(truncate(pathname || "/", 160));

	return `<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>404 · Page not found</title>
		<meta name="robots" content="noindex" />
		<link rel="icon" type="image/svg+xml" href="${FAVICON_PATH}" />
		<style>${sharedStyles}${notFoundStyles}</style>
	</head>
	<body>
		<header class="site-header">
			<a class="brand" href="/">
				<span class="brand-mark" aria-hidden="true"></span>
				<span>Text to Image</span>
			</a>
			<a class="ghost-link" href="/">Home</a>
		</header>

		<main class="page not-found">
			<p class="code" aria-hidden="true">404</p>
			<h1>This page could not be found</h1>
			<p class="lede">
				Nothing is served at <code>${requestedPath}</code>. The only route this Worker exposes is the
				text-to-image generator on the home page.
			</p>
			<div class="actions">
				<a class="primary" href="/">Back to the generator</a>
			</div>
		</main>

		<footer class="site-footer">
			<span>Cloudflare Workers AI</span>
			<span>Error 404 · Not Found</span>
		</footer>
	</body>
</html>`;
}