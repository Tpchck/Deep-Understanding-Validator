import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function toOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value.includes('://') ? value : `https://${value}`).origin;
  } catch {
    return null;
  }
}

/** Origins allowed to call the app: localhost, the configured site and this Vercel deployment. */
function getTrustedOrigins(): Set<string> {
  const candidates = [
    'http://localhost:3000',
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_URL,                    // this deployment
    process.env.VERCEL_BRANCH_URL,             // this branch's preview alias
    process.env.VERCEL_PROJECT_PRODUCTION_URL, // production domain
  ];
  return new Set(candidates.map(toOrigin).filter((o): o is string => o !== null));
}

function isTrustedOrigin(originOrReferer: string): boolean {
  const origin = toOrigin(originOrReferer);
  return origin !== null && getTrustedOrigins().has(origin);
}

// Pages and files anyone may open without signing in.
const PUBLIC_PREFIXES = ["/login", "/register", "/api/auth", "/api/cron"];
const PUBLIC_EXACT = new Set(["/", "/robots.txt", "/sitemap.xml", "/opengraph-image", "/twitter-image"]);

function isPublicPath(pathname: string): boolean {
  return PUBLIC_EXACT.has(pathname) || PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
}

export async function middleware(request: NextRequest) {
  // 1. CORS check
  const origin = request.headers.get('origin');
  if (origin && !isTrustedOrigin(origin)) {
    return new NextResponse('CORS Forbidden', { status: 403 });
  }

  // 2. CSRF (Referer check for mutating methods)
  if (["POST", "PUT", "DELETE", "PATCH"].includes(request.method)) {
    const referer = request.headers.get('referer');
    if (referer && !isTrustedOrigin(referer)) {
      return new NextResponse('CSRF Forbidden', { status: 403 });
    }
  }

  // 3. Supabase Auth and Session Management
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // refresh session — important for SSR
  const { data: { user } } = await supabase.auth.getUser();

  // not logged in -> send to login (except public pages)
  if (!user && !isPublicPath(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // already logged in but trying access auth pages -> go to dashboard
  // (guests may still open these pages to create a real account)
  if (
    user &&
    !user.is_anonymous &&
    (request.nextUrl.pathname.startsWith("/login") ||
      request.nextUrl.pathname.startsWith("/register"))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  supabaseResponse.headers.set("x-pathname", request.nextUrl.pathname);
  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
