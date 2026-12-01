/**
 * Build-time switches (set as Docker build args / env vars, see Dockerfile).
 *
 *   VITE_SITE_URL     public URL of this site            (default https://nhacocay.zailabs.studio)
 *   VITE_NOINDEX      keep search engines out            (default true while this is a pitch demo)
 *   VITE_DEMO         show the "Bản demo" ribbon         (default true)
 *   VITE_ZAILABS_URL  where the demo ribbon links back   (default https://zailabs.studio)
 */
const env = import.meta.env;

export const SITE_URL = (env.VITE_SITE_URL ?? "https://nhacocay.zailabs.studio").replace(/\/+$/, "");
export const NOINDEX = env.VITE_NOINDEX !== "false";
export const DEMO = env.VITE_DEMO !== "false";
export const ZAILABS_URL = (env.VITE_ZAILABS_URL ?? "https://zailabs.studio").replace(/\/+$/, "");
