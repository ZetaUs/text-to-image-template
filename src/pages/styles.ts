/**
 * Styles shared by every rendered page.
 *
 * The Worker ships no static asset binding, so CSS is inlined into each
 * document. Keeping it in one module avoids the home page and the 404 page
 * drifting apart visually.
 */
export const sharedStyles = /* css */ `
	:root {
		color-scheme: light dark;
		--bg: #f5f5f7;
		--surface: #ffffff;
		--surface-muted: #fafafa;
		--border: #e4e4ea;
		--text: #1b1b1f;
		--text-muted: #6b6b76;
		--accent: #f38020;
		--accent-strong: #c9620a;
		--danger: #c02626;
		--radius: 14px;
		--shadow: 0 1px 2px rgba(16, 16, 20, 0.06), 0 12px 32px -18px rgba(16, 16, 20, 0.3);
	}

	@media (prefers-color-scheme: dark) {
		:root {
			--bg: #0e0e11;
			--surface: #17171c;
			--surface-muted: #1d1d23;
			--border: #2a2a33;
			--text: #f2f2f5;
			--text-muted: #9b9baa;
			--accent: #f38020;
			--accent-strong: #ffa95e;
			--danger: #ff7b72;
			--shadow: 0 1px 2px rgba(0, 0, 0, 0.45), 0 16px 40px -20px rgba(0, 0, 0, 0.85);
		}
	}

	*,
	*::before,
	*::after {
		box-sizing: border-box;
	}

	[hidden] {
		display: none !important;
	}

	html {
		-webkit-text-size-adjust: 100%;
	}

	body {
		margin: 0;
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		background-color: var(--bg);
		background-image: radial-gradient(circle at 12% -10%, rgba(243, 128, 32, 0.16), transparent 55%);
		color: var(--text);
		font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
		font-size: 16px;
		line-height: 1.55;
		-webkit-font-smoothing: antialiased;
	}

	.site-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 20px clamp(20px, 5vw, 48px);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		font-weight: 650;
		letter-spacing: -0.01em;
		color: inherit;
		text-decoration: none;
	}

	.brand-mark {
		width: 22px;
		height: 22px;
		border-radius: 7px;
		background-image: linear-gradient(135deg, #f38020, #f9b56b);
		box-shadow: 0 4px 12px -4px rgba(243, 128, 32, 0.85);
	}

	.ghost-link {
		color: var(--text-muted);
		font-size: 14px;
		font-weight: 500;
		text-decoration: none;
		border-bottom: 1px solid transparent;
		transition: color 0.15s ease, border-color 0.15s ease;
	}

	.ghost-link:hover {
		color: var(--text);
		border-bottom-color: var(--border);
	}

	.page {
		flex: 1;
		width: 100%;
		max-width: 1080px;
		margin: 0 auto;
		padding: clamp(8px, 3vw, 24px) clamp(20px, 5vw, 48px) 64px;
	}

	.hero {
		max-width: 720px;
		margin-bottom: clamp(24px, 4vw, 40px);
	}

	.eyebrow {
		margin: 0 0 12px;
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}

	h1 {
		margin: 0 0 14px;
		font-size: clamp(30px, 5vw, 46px);
		line-height: 1.1;
		letter-spacing: -0.025em;
		font-weight: 680;
	}

	.lede {
		margin: 0;
		max-width: 60ch;
		color: var(--text-muted);
		font-size: clamp(15px, 2vw, 17px);
	}

	.muted {
		color: var(--text-muted);
	}

	.workspace {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: clamp(16px, 2.5vw, 24px);
		align-items: start;
	}

	.card {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
	}

	.composer {
		display: flex;
		flex-direction: column;
		gap: 18px;
		padding: clamp(18px, 3vw, 26px);
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.field-label {
		font-size: 13px;
		font-weight: 600;
	}

	textarea,
	input[type="text"],
	select {
		width: 100%;
		padding: 12px 14px;
		font: inherit;
		font-size: 15px;
		color: inherit;
		background: var(--surface-muted);
		border: 1px solid var(--border);
		border-radius: 10px;
		outline: none;
		transition: border-color 0.15s ease, box-shadow 0.15s ease;
	}

	textarea {
		min-height: 92px;
		resize: vertical;
	}

	textarea:focus,
	input[type="text"]:focus,
	select:focus {
		border-color: var(--accent);
		box-shadow: 0 0 0 3px rgba(243, 128, 32, 0.18);
	}

	.advanced summary {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 2px 0;
		font-size: 13px;
		font-weight: 600;
		color: var(--text-muted);
		cursor: pointer;
		list-style: none;
	}

	.advanced summary::-webkit-details-marker {
		display: none;
	}

	.advanced summary::before {
		content: "\\203A";
		display: inline-block;
		font-size: 15px;
		line-height: 1;
		transition: transform 0.15s ease;
	}

	.advanced[open] summary::before {
		transform: rotate(90deg);
	}

	.advanced summary:hover {
		color: var(--text);
	}

	.advanced-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 140px;
		gap: 14px;
		padding-top: 14px;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 14px;
		flex-wrap: wrap;
	}

	.primary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 9px;
		padding: 12px 22px;
		font: inherit;
		font-size: 15px;
		font-weight: 620;
		color: #ffffff;
		text-decoration: none;
		background-image: linear-gradient(180deg, #f79020, #dd6b0a);
		border: none;
		border-radius: 10px;
		cursor: pointer;
		box-shadow: 0 8px 20px -12px rgba(243, 128, 32, 0.95);
		transition: transform 0.12s ease, filter 0.15s ease;
	}

	.primary:hover:not(:disabled) {
		filter: brightness(1.06);
	}

	.primary:active:not(:disabled) {
		transform: translateY(1px);
	}

	.primary:disabled {
		cursor: progress;
		opacity: 0.75;
	}

	.hint {
		font-size: 12.5px;
		color: var(--text-muted);
	}

	.spinner {
		display: none;
		width: 15px;
		height: 15px;
		border: 2px solid rgba(255, 255, 255, 0.45);
		border-top-color: #ffffff;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	.is-busy .spinner {
		display: inline-block;
	}

	.spinner.large {
		display: inline-block;
		width: 30px;
		height: 30px;
		border-width: 3px;
		border-color: rgba(243, 128, 32, 0.25);
		border-top-color: var(--accent);
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.error {
		margin: 0;
		padding: 11px 14px;
		font-size: 14px;
		color: var(--danger);
		background: rgba(192, 38, 38, 0.08);
		border: 1px solid rgba(192, 38, 38, 0.28);
		border-radius: 10px;
	}

	.result {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-height: 320px;
		margin: 0;
		padding: 14px;
	}

	.result-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 6px;
		aspect-ratio: 1;
		padding: 24px;
		text-align: center;
		background: var(--surface-muted);
		border: 1px dashed var(--border);
		border-radius: 10px;
	}

	.result-empty p {
		margin: 0;
	}

	.result-empty .muted {
		font-size: 13px;
	}

	.result-image {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 10px;
		background: var(--surface-muted);
	}

	.result-loading {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 14px;
		aspect-ratio: 1;
		border-radius: 10px;
		background: var(--surface-muted);
	}

	.result-loading p {
		margin: 0;
		font-size: 13px;
	}

	.result-caption {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		font-size: 12.5px;
		color: var(--text-muted);
	}

	.result-caption span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	code {
		padding: 1px 5px;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.92em;
		background: var(--surface-muted);
		border: 1px solid var(--border);
		border-radius: 5px;
	}

	.site-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
		padding: 20px clamp(20px, 5vw, 48px) 28px;
		border-top: 1px solid var(--border);
		font-size: 12.5px;
		color: var(--text-muted);
	}

	@media (max-width: 860px) {
		.workspace {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 520px) {
		.advanced-grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.field-inline {
		flex-direction: row;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}

	.field-inline select {
		width: auto;
		min-width: 170px;
	}

	.result-error {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		aspect-ratio: 1;
		padding: 28px 24px;
		text-align: center;
		background: rgba(192, 38, 38, 0.07);
		border: 1px solid rgba(192, 38, 38, 0.28);
		border-radius: 10px;
	}

	.result-error-title {
		margin: 0;
		font-size: 15px;
		font-weight: 600;
		line-height: 1.45;
		color: var(--danger);
	}

	.result-error-detail {
		margin: 0;
		max-height: 120px;
		overflow: auto;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 11.5px;
		line-height: 1.5;
		color: var(--text-muted);
		word-break: break-word;
	}

	.ghost-button {
		margin-top: 4px;
		padding: 9px 18px;
		font: inherit;
		font-size: 13.5px;
		font-weight: 600;
		color: var(--text);
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 9px;
		cursor: pointer;
		transition: border-color 0.15s ease, color 0.15s ease;
	}

	.ghost-button:hover {
		color: var(--accent-strong);
		border-color: var(--accent);
	}

	@media (prefers-reduced-motion: reduce) {
		*,
		*::before,
		*::after {
			animation-duration: 0.01ms !important;
			animation-iteration-count: 1 !important;
			transition-duration: 0.01ms !important;
		}
	}
`;