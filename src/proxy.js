import { NextResponse } from "next/server";

export function proxy(request) {
  const pathname = request.nextUrl.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-olborg-locale", pathname === "/de" || pathname.startsWith("/de/") ? "de-DE" : "pl-PL");
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/", "/de/:path*", "/((?!api/|_next/|images/|uploads/|[^/]+\\.[^/]+$).*)"],
};
