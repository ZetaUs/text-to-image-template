/**
 * Site icon served at `/favicon.svg`.
 *
 * Kept inline as markup instead of a static asset so the Worker stays a single
 * deployable script with no asset binding.
 */
const parts = [
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="Text to Image">',
	'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
	'<stop offset="0" stop-color="#f79020"/><stop offset="1" stop-color="#d9690a"/>',
	"</linearGradient></defs>",
	'<rect width="32" height="32" rx="9" fill="url(#g)"/>',
	'<circle cx="16" cy="14.5" r="5.5" fill="#ffffff"/>',
	'<rect x="9" y="22.5" width="14" height="2.6" rx="1.3" fill="#ffffff" opacity="0.9"/>',
	"</svg>",
];

export const faviconSvg = parts.join("");