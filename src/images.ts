const photo = /\/(men|women)-\d+\.webp$/;
const drawn = /^images\/(?!(women\/)?(men|women)-)[a-z0-9-]+\.webp$/;

/** Bundled products without a licensed photo show a generic bottle drawing, labelled as such. */
export const isIllustration = (url: string) => drawn.test(url) && !photo.test(url);

/** Only bundled images have a 400px copy; an admin-supplied URL is used as it is. */
export const srcSet = (url: string) =>
  url.startsWith("images/") ? `${url.replace(".webp", "-400.webp")} 400w, ${url} 640w` : undefined;
