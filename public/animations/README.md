# Loading animation

Replace `public/animations/lottie.json` with the contents of your exported LottieFiles animation JSON. Keep the filename `lottie.json`.

Browser path: `/animations/lottie.json`

Use a standard Lottie `.json` animation, not a `.lottie` ZIP file or a LottieFiles webpage URL. Prefer an animation with embedded assets; if the JSON references image files, put those assets here and preserve its relative paths. Keep the animation lightweight.

The supplied JSON is an empty placeholder. A small spinner displays until a valid animation with layers is added. Invalid or missing JSON also falls back to the spinner. Changes are fetched without browser caching on each new loading-screen mount; refresh to use a replacement file. A deployment still needs to include the replacement file.

Reduced-motion users see a still frame rather than a looping animation.
