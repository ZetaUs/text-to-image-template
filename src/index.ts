import { faviconSvg } from "./pages/favicon";
import { homePage } from "./pages/home";
import { notFoundPage } from "./pages/not-found";
import { ALLOWED_SIZES, DEFAULT_SIZE, MAX_PROMPT_LENGTH, MODEL_ID, type AllowedSize } from "./pages/shared";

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

function jsonError(status: number, message: string): Response {
	return new Response(JSON.stringify({ error: message }), { status, headers: JSON_HEADERS });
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
	negativePrompt: string;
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

	const negativePrompt = (textField(fields.negative_prompt) || textField(fields.negativePrompt)).trim();
	const size = parseSize(fields.size) ?? DEFAULT_SIZE;

	return { prompt, negativePrompt, size };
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

	const modelInputs: AiTextToImageInput = {
		prompt: input.prompt,
		width: input.size,
		height: input.size,
	};
	if (input.negativePrompt) {
		modelInputs.negative_prompt = input.negativePrompt;
	}

	try {
		const generated = await env.AI.run(MODEL_ID, modelInputs);
		return new Response(generated, {
			headers: {
				"content-type": "image/png",
				"cache-control": "no-store",
			},
		});
	} catch (error) {
		console.error("text-to-image generation failed", error);
		return jsonError(502, "The image model could not render this prompt. Try again in a moment.");
	}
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