import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/marketing(.*)",
  "/pricing(.*)",
  "/share(.*)",
  "/shared(.*)",
]);

const e2eAuthStubEnabled = process.env.NEXT_PUBLIC_E2E_AUTH_STUB === "true";

export default e2eAuthStubEnabled
  ? function middleware() {
      return NextResponse.next();
    }
  : clerkMiddleware(async (auth, req) => {
      if (!isPublicRoute(req)) {
        await auth.protect();
      }
    });

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes.
    "/(api|trpc)(.*)",
    // Always run for Clerk's auto-proxy path.
    "/__clerk/:path*",
  ],
};
