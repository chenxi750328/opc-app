import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "dev-secret-change-me-in-production"
);

export default async function proxy(req: NextRequest) {
  const token = req.cookies.get("opc-session")?.value;
  const isLoggedIn = token ? await verify(token) : false;
  const path = req.nextUrl.pathname;

  // Allow public routes
  if (path === "/" || path === "/pricing" || path === "/login" || path.startsWith("/api/auth") || path.startsWith("/api/webhook")) {
    // Redirect logged-in users away from login
    if (isLoggedIn && path === "/login") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  // Redirect unauthenticated to login
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

async function verify(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, SECRET);
    return true;
  } catch {
    return false;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
