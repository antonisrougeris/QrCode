import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip API, Next internals, hosted QR redirects (/s/...) and files with extensions.
  matcher: ["/((?!api|s/|_next|_vercel|.*\\..*).*)"],
};
