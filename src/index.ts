import { faviconSvg } from "./pages/favicon";
import { homePage } from "./pages/home";
import { notFoundPage } from "./pages/not-found";
import {
	ALLOWED_SIZES,
	DEFAULT_SIZE,
	IMAGE_MODELS,
	MAX_PROMPT_LENGTH,
	type AllowedSize,
	type ImageModel,
} from "./pages/shared";

const HTML_HEADERS = {
	"content-type": "text/html; charset=utf-8",
	"x-content-type-options": "nosniff",
	"referrer-policy": "strict-origin-when-cross-origin",
};

const JSON_HEADERS = {
	"content-type": "application/json; charset=utf-8",
	"cache-control": "no-store",
};

class HttpError extends Error {
	readonly status: number;

	constructor(status: number, message: string) {
		super(message);
		this.name = "HttpError";
		this.status = status;
	}
}

function htmlResponse(body: string, status = 200): Response {
	return new Response(body, {
		status,
		headers: {
			...HTML_HEADERS,
			"cache-control": status === 200 ? "public, max-age=0, must-revalidate" : "no-store",
		},
	});
}

function jsonError(status: number, message: string, detail?: string): Response {
	const payload: { error: string; detail?: string } = { error: message };
	if (detail) {
		payload.detail = detail;
	}
	return new Response(JSON.stringify(payload), { status, headers: JSON_HEADERS });
}

function methodNotAllowed(allow: string): Response {
	return new Response("Method Not Allowed", {
		status: 405,
		headers: {
			allow,
			"content-type": "text/plain; charset=utf-8",
			"cache-control": "no-store",
		},
	});
}

interface GenerationInput {
	prompt: string;
	size: AllowedSize;
}

function textField(value: unknown): string {
	return typeof value === "string" ? value : "";
}

function parseSize(value: unknown): AllowedSize | null {
	const size = Number.parseInt(textField(value), 10);
	return ALLOWED_SIZES.find((allowed) => allowed === size) ?? null;
}

async function readInputs(request: Request): Promise<GenerationInput> {
	const contentType = request.headers.get("content-type") ?? "";
	let fields: Record<string, unknown> = {};

	if (contentType.includes("application/json")) {
		let payload: unknown;
		try {
			payload = await request.json();
		} catch {
			throw new HttpError(400, "Request body is not valid JSON.");
		}
		fields = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
	} else if (contentType.includes("multipart/form-data") || contentType.includes("urlencoded")) {
		const formData = await request.formData();
		fields = Object.fromEntries(formData.entries());
	} else {
		throw new HttpError(415, "Send the prompt as JSON or as form data.");
	}

	const prompt = textField(fields.prompt).trim();
	if (!prompt) {
		throw new HttpError(400, "A prompt is required.");
	}
	if (prompt.length > MAX_PROMPT_LENGTH) {
		throw new HttpError(400, `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.`);
	}

	return { prompt, size: parseSize(fields.size) ?? DEFAULT_SIZE };
}

function extractBase64Image(output: unknown): string {
	if (!output || typeof output !== "object") {
		throw new Error("model returned an unexpected payload");
	}
	const image = (output as { image?: unknown }).image;
	if (typeof image !== "string" || image.length === 0) {
		throw new Error("model returned no image data");
	}
	return image;
}

function decodeBase64(base64: string): Uint8Array {
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let index = 0; index < binary.length; index += 1) {
		bytes[index] = binary.charCodeAt(index);
	}
	return bytes;
}

function detectContentType(bytes: Uint8Array): string {
	if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
		return "image/png";
	}
	if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
		return "image/jpeg";
	}
	if (
		bytes.length >= 12 &&
		bytes[8] === 0x57 &&
		bytes[9] === 0x45 &&
		bytes[10] === 0x42 &&
		bytes[11] === 0x50
	) {
		return "image/webp";
	}
	return "image/jpeg";
}

async function runImageModel(
	env: Env,
	model: ImageModel,
	prompt: string,
	size: AllowedSize,
): Promise<string> {
	if (model.id === "@cf/black-forest-labs/flux-2-klein-9b") {
		const form = new FormData();
		form.append("prompt", prompt);
		form.append("width", String(size));
		form.append("height", String(size));

		const encoded = new Response(form);
		const output = await env.AI.run("@cf/black-forest-labs/flux-2-klein-9b", {
			multipart: {
				body: encoded.body ?? undefined,
				contentType: encoded.headers.get("content-type") ?? undefined,
			},
		});
		return extractBase64Image(output);
	}

	const output = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
		prompt,
		steps: 4,
	});
	return extractBase64Image(output);
}

async function generateImage(request: Request, env: Env): Promise<Response> {
	let input: GenerationInput;
	try {
		input = await readInputs(request);
	} catch (error) {
		if (error instanceof HttpError) {
			return jsonError(error.status, error.message);
		}
		return jsonError(400, "Could not read the request body.");
	}

	const failures: string[] = [];

	for (const model of IMAGE_MODELS) {
		try {
			const base64 = await runImageModel(env, model, input.prompt, input.size);
			const bytes = decodeBase64(base64);
			return new Response(bytes, {
				headers: {
					"content-type": detectContentType(bytes),
					"cache-control": "no-store",
					"x-image-model": model.id,
					"x-image-model-label": model.label,
					"x-image-bytes": String(bytes.byteLength),
				},
			});
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			console.error("image generation failed", model.id, message);
			failures.push(`${model.label}: ${message}`);
		}
	}

	return jsonError(
		502,
		"The image model could not render this prompt. Try again in a moment.",
		failures.join(" | "),
	);
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const { pathname } = new URL(request.url);
		const method = request.method.toUpperCase();

		if (pathname === "/favicon.svg") {
			if (method !== "GET" && method !== "HEAD") {
				return methodNotAllowed("GET, HEAD");
			}
			return new Response(faviconSvg, {
				headers: {
					"content-type": "image/svg+xml; charset=utf-8",
					"cache-control": "public, max-age=86400",
				},
			});
		}

		if (pathname === "/favicon.ico") {
			return new Response(null, { status: 204 });
		}

		if (pathname === "/" || pathname === "/index.html") {
			if (method === "GET" || method === "HEAD") {
				return htmlResponse(homePage());
			}
			if (method === "POST") {
				return generateImage(request, env);
			}
			return methodNotAllowed("GET, HEAD, POST");
		}

		if (pathname === "/api/generate") {
			if (method === "POST") {
				return generateImage(request, env);
			}
			return methodNotAllowed("POST");
		}

		return htmlResponse(notFoundPage(pathname), 404);
	},
} satisfies ExportedHandler<Env>;