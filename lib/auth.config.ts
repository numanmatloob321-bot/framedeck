import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/sign-in",
    newUser: "/dashboard",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isDashboard = nextUrl.pathname.startsWith("/dashboard");
      const isAdmin = nextUrl.pathname.startsWith("/admin");
      const isProtectedApi =
        nextUrl.pathname.startsWith("/api/") &&
        !nextUrl.pathname.startsWith("/api/auth") &&
        !nextUrl.pathname.startsWith("/api/webhooks") &&
        !nextUrl.pathname.startsWith("/api/shares") &&
        !nextUrl.pathname.startsWith("/api/s");

      // Role is enforced in requireAdmin() against the database.
      // Middleware only ensures the visitor is signed in.
      if (isAdmin) {
        return isLoggedIn;
      }

      if (isDashboard || isProtectedApi) {
        if (isLoggedIn) return true;
        return false;
      }

      if (
        isLoggedIn &&
        (nextUrl.pathname === "/sign-in" || nextUrl.pathname === "/sign-up")
      ) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.planTier = user.planTier;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        session.user.planTier = (token.planTier as string) ?? "FREE";
        session.user.role = (token.role as string) ?? "USER";
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
