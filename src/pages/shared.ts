/** Shared constants used by every rendered page. */

/** Route served by the Worker for the site icon. */
export const FAVICON_PATH = "/favicon.svg";

/**
 * Workers AI text-to-image models, tried in order until one succeeds.
 *
 * The template originally targeted `@cf/stabilityai/stable-diffusion-xl-base-1.0`,
 * which Cloudflare retired on 2026-11-20 — calls to it now fail with HTTP 410 /
 * error 5028 and no automatic redirect, so the generator has to speak to the
 * current FLUX models instead.
 */
export const IMAGE_MODELS = [
	{
		id: "@cf/black-forest-labs/flux-2-klein-9b",
		label: "FLUX.2 klein 9B",
		supportsSize: true,
	},
	{
		id: "@cf/black-forest-labs/flux-1-schnell",
		label: "FLUX.1 schnell",
		supportsSize: false,
	},
] as const;

export type ImageModel = (typeof IMAGE_MODELS)[number];

/** Prompt characters accepted by the form and the API. */
export const MAX_PROMPT_LENGTH = 2000;

/** Square edge lengths requested from the primary model, in pixels. */
export const ALLOWED_SIZES = [512, 768, 1024] as const;

export type AllowedSize = (typeof ALLOWED_SIZES)[number];

export const DEFAULT_SIZE: AllowedSize = 1024;

/** Prompt pre-filled in the form so the page works on first visit. */
export const DEFAULT_PROMPT = "cyberpunk cat";