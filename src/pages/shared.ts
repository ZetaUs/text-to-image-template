/** Shared constants used by every rendered page. */

/** Route served by the Worker for the site icon. */
export const FAVICON_PATH = "/favicon.svg";

/** The Workers AI text-to-image model used by the generator route. */
export const MODEL_ID = "@cf/stabilityai/stable-diffusion-xl-base-1.0";

/** Prompt characters accepted by the form and the API. */
export const MAX_PROMPT_LENGTH = 2000;

/** Square edge lengths the model is asked to render, in pixels. */
export const ALLOWED_SIZES = [512, 768, 1024] as const;

export type AllowedSize = (typeof ALLOWED_SIZES)[number];

export const DEFAULT_SIZE: AllowedSize = 1024;

/** Prompt pre-filled in the form so the page works on first visit. */
export const DEFAULT_PROMPT = "cyberpunk cat";
