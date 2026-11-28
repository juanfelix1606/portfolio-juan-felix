import { spawnSync } from "node:child_process";

type NpmScript = "db:migrate" | "build";
type RunScript = (script: NpmScript) => void;
type VercelBuildEnvironment = {
  VERCEL_ENV?: string;
  DATABASE_URL?: string;
  DATABASE_AUTH_TOKEN?: string;
};

function hasRemoteDatabaseUrl(value: string | undefined) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "libsql:")
      && !["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  } catch {
    return false;
  }
}

function runNpmScript(script: NpmScript) {
  const npmCli = process.env.npm_execpath;
  if (!npmCli) throw new Error("Cannot locate the package manager CLI for the Vercel build.");

  const result = spawnSync(process.execPath, [npmCli, "run", script], {
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`npm run ${script} failed with exit code ${result.status ?? "unknown"}`);
}

export function runVercelBuild(
  env: VercelBuildEnvironment = {
    VERCEL_ENV: process.env.VERCEL_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    DATABASE_AUTH_TOKEN: process.env.DATABASE_AUTH_TOKEN,
  },
  runScript: RunScript = runNpmScript,
) {
  if (env.VERCEL_ENV === "production") {
    if (!hasRemoteDatabaseUrl(env.DATABASE_URL)) {
      throw new Error("Production Vercel builds require a remote DATABASE_URL.");
    }
    if (!env.DATABASE_AUTH_TOKEN?.trim()) {
      throw new Error("Production Vercel builds require DATABASE_AUTH_TOKEN.");
    }
    runScript("db:migrate");
  }

  runScript("build");
}
