import worker from "../src/index";

/**
 * 1x1 transparent PNG. FLUX models return `{ image: "<base64>" }`, so the stub
 * mirrors that shape instead of returning raw bytes.
 */
const transparentPngBase64 =
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const env = {
	AI: {
		run: async () => ({ image: transparentPngBase64 }),
	},
} as unknown as Env;

export default {
	fetch(request: Request): Promise<Response> {
		return worker.fetch(request, env);
	},
};