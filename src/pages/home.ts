import {
	ALLOWED_SIZES,
	DEFAULT_PROMPT,
	DEFAULT_SIZE,
	FAVICON_PATH,
	IMAGE_MODELS,
	MAX_PROMPT_LENGTH,
} from "./shared";
import { sharedStyles } from "./styles";

const sizeOptions = ALLOWED_SIZES.map(
	(size) =>
		`\t\t\t\t\t\t\t<option value="${size}"${size === DEFAULT_SIZE ? " selected" : ""}>${size} × ${size}</option>`,
).join("\n");

const modelChain = IMAGE_MODELS.map((model) => model.label).join(" → ");

const pageScript = /* js */ `
	(function () {
		var form = document.getElementById("generate-form");
		if (!form) return;

		var promptField = document.getElementById("prompt");
		var sizeField = document.getElementById("size");
		var button = document.getElementById("generate-button");
		var buttonLabel = document.getElementById("generate-label");
		var errorBox = document.getElementById("error");
		var detailBox = document.getElementById("error-detail");
		var image = document.getElementById("result-image");
		var emptyState = document.getElementById("result-empty");
		var loadingState = document.getElementById("result-loading");
		var caption = document.getElementById("result-caption");
		var meta = document.getElementById("result-meta");
		var downloadLink = document.getElementById("result-download");
		var objectUrl = null;

		function setBusy(busy) {
			button.disabled = busy;
			button.classList.toggle("is-busy", busy);
			buttonLabel.textContent = busy ? "Generating…" : "Generate image";
		}

		function showError(message, detail) {
			errorBox.textContent = message;
			errorBox.hidden = false;
			if (detail) {
				detailBox.textContent = detail;
				detailBox.hidden = false;
			} else {
				detailBox.textContent = "";
				detailBox.hidden = true;
			}
		}

		function clearError() {
			errorBox.textContent = "";
			errorBox.hidden = true;
			detailBox.textContent = "";
			detailBox.hidden = true;
		}

		function showLoading() {
			emptyState.hidden = true;
			image.hidden = true;
			caption.hidden = true;
			loadingState.hidden = false;
		}

		function showEmpty() {
			loadingState.hidden = true;
			image.hidden = true;
			caption.hidden = true;
			emptyState.hidden = false;
		}

		function extensionFor(type) {
			if (type === "image/png") return "png";
			if (type === "image/webp") return "webp";
			return "jpg";
		}

		async function generate() {
			var prompt = (promptField.value || "").trim();
			if (!prompt) {
				showError("Enter a prompt before generating an image.", "");
				promptField.focus();
				return;
			}

			clearError();
			setBusy(true);
			showLoading();

			var startedAt = Date.now();
			var body = new FormData();
			body.set("prompt", prompt);
			body.set("size", sizeField.value);

			try {
				var response = await fetch("/api/generate", {
					method: "POST",
					headers: { accept: "image/*" },
					body: body
				});

				if (!response.ok) {
					var message = "Generation failed with status " + response.status + ".";
					var detail = "";
					try {
						var payload = await response.json();
						if (payload && payload.error) message = payload.error;
						if (payload && payload.detail) detail = payload.detail;
					} catch (ignored) {}
					throw new Error(message + (detail ? "\n" + detail : ""));
				}

				var blob = await response.blob();
				var usedModel = response.headers.get("x-image-model-label") || "";
				if (objectUrl) URL.revokeObjectURL(objectUrl);
				objectUrl = URL.createObjectURL(blob);

				image.src = objectUrl;
				image.alt = prompt;
				image.hidden = false;
				downloadLink.href = objectUrl;
				downloadLink.setAttribute("download", "generated-image." + extensionFor(blob.type));
				downloadLink.hidden = false;

				var parts = [prompt];
				if (usedModel) parts.push(usedModel);
				parts.push(((Date.now() - startedAt) / 1000).toFixed(1) + "s");
				meta.textContent = parts.join(" · ");
				caption.hidden = false;
				loadingState.hidden = true;
			} catch (error) {
				loadingState.hidden = true;
				var text = error && error.message ? error.message : "Something went wrong. Please try again.";
				var lines = text.split("\n");
				showError(lines[0], lines.slice(1).join(" "));
				showEmpty();
			} finally {
				loadingState.hidden = true;
				setBusy(false);
			}
		}

		form.addEventListener("submit", function (event) {
			event.preventDefault();
			generate();
		});

		promptField.addEventListener("keydown", function (event) {
			if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
				event.preventDefault();
				generate();
			}
		});
	})();
`;

export function homePage(): string {
	return `<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>Text to Image · Workers AI</title>
		<meta
			name="description"
			content="Generate images from text prompts with FLUX models on Cloudflare Workers AI."
		/>
		<meta name="color-scheme" content="light dark" />
		<link rel="icon" type="image/svg+xml" href="${FAVICON_PATH}" />
		<style>${sharedStyles}</style>
	</head>
	<body>
		<header class="site-header">
			<a class="brand" href="/">
				<span class="brand-mark" aria-hidden="true"></span>
				<span>Text to Image</span>
			</a>
			<a
				class="ghost-link"
				href="https://developers.cloudflare.com/workers-ai/models/"
				target="_blank"
				rel="noreferrer"
				>Model catalog</a
			>
		</header>

		<main class="page">
			<section class="hero">
				<p class="eyebrow">Workers AI</p>
				<h1>Text to image</h1>
				<p class="lede">
					Describe a scene and Cloudflare Workers AI renders it on a GPU network. Most images take a
					few seconds.
				</p>
			</section>

			<section class="workspace">
				<form class="card composer" id="generate-form" method="post" action="/" novalidate>
					<label class="field">
						<span class="field-label">Prompt</span>
						<textarea
							id="prompt"
							name="prompt"
							rows="3"
							maxlength="${MAX_PROMPT_LENGTH}"
							placeholder="A cyberpunk cat on a neon-lit street"
							required
						>${DEFAULT_PROMPT}</textarea>
					</label>

					<div class="field field-inline">
						<span class="field-label">Size</span>
						<select id="size" name="size">
${sizeOptions}
						</select>
					</div>

					<div class="actions">
						<button class="primary" id="generate-button" type="submit">
							<span class="spinner" aria-hidden="true"></span>
							<span id="generate-label">Generate image</span>
						</button>
						<span class="hint">Ctrl / ⌘ + Enter to submit</span>
					</div>

					<p class="error" id="error" role="alert" hidden></p>
					<p class="error-detail" id="error-detail" hidden></p>
				</form>

				<figure class="card result">
					<div class="result-empty" id="result-empty">
						<p>Your image will appear here</p>
						<p class="muted">
							Try “cyberpunk cat”, “isometric city at dusk” or “watercolor lighthouse”.
						</p>
					</div>
					<img class="result-image" id="result-image" alt="" hidden />
					<div class="result-loading" id="result-loading" hidden>
						<span class="spinner large" aria-hidden="true"></span>
						<p class="muted">Rendering on Workers AI…</p>
					</div>
					<figcaption class="result-caption" id="result-caption" hidden>
						<span id="result-meta"></span>
						<a class="ghost-link" id="result-download" download="generated-image.jpg" hidden
							>Download</a
						>
					</figcaption>
				</figure>
			</section>
		</main>

		<footer class="site-footer">
			<span>Powered by Cloudflare Workers AI</span>
			<span>Models <code>${modelChain}</code></span>
		</footer>

		<script>${pageScript}</script>
	</body>
</html>`;
}