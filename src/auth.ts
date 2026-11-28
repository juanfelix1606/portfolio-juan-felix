import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, account }) {
      if (account) {
        if (account.provider !== "github" || !/^\d+$/.test(account.providerAccountId)) throw new Error("Invalid GitHub account ID");
        token.sub = `github:${account.providerAccountId}`;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && typeof token.sub === "string" && /^github:\d+$/.test(token.sub)) session.user.id = token.sub;
      return session;
    },
  },
});
