import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const errors = [];
const secretPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,}|npm_[A-Za-z0-9]{30,})\b/,
  /\bAKIA[A-Z0-9]{16}\b/,
];
for (const file of files) {
  if (
    /(?:^|\/)(?:\.env(?:\..*)?|\.npmrc)$/.test(file) &&
    !file.endsWith(".env.example")
  )
    errors.push(`${file}: credential configuration is tracked`);
  const source = readFileSync(file, "utf8");
  if (
    file !== "scripts/security-check.mjs" &&
    secretPatterns.some((pattern) => pattern.test(source))
  )
    errors.push(`${file}: possible credential material`);
  if (file.startsWith(".github/workflows/")) {
    for (const [, action] of source.matchAll(/uses:\s*([^\s#]+)/g)) {
      if (
        !action.startsWith("./") &&
        !/^[\w.-]+\/[\w./-]+@[a-f0-9]{40}$/.test(action)
      )
        errors.push(`${file}: action is not pinned: ${action}`);
    }
    if (/pull_request_target/.test(source))
      errors.push(
        `${file}: privileged pull-request trigger requires a dedicated security review`,
      );
    if (!/^permissions:/m.test(source))
      errors.push(`${file}: missing explicit token permissions`);
  }
  if (file.startsWith("docs/") && file.endsWith(".html")) {
    if (!source.includes("Content-Security-Policy"))
      errors.push(`${file}: missing content security policy`);
    if (/<script\b(?![^>]*\bsrc=)[^>]*>\s*\S/i.test(source))
      errors.push(`${file}: inline script is not allowed`);
    if (/\son[a-z]+\s*=/i.test(source))
      errors.push(`${file}: inline event handler is not allowed`);
  }
}
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
if (
  !Array.isArray(pkg.files) ||
  pkg.files.includes("*") ||
  pkg.files.includes(".")
)
  errors.push("package.json: unsafe publishing allowlist");
for (const name of ["bootstrap", "esbuild"])
  if (pkg.dependencies?.[name])
    errors.push(
      `package.json: ${name} should remain a docs development dependency`,
    );
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
for (const [path, pkg] of Object.entries(lock.packages)) {
  if (path && pkg.resolved?.startsWith("https:") && !pkg.integrity)
    errors.push(`${path}: missing lockfile integrity`);
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `Repository policy passed for ${files.length} tracked files. This is a targeted check, not a complete secret scanner.`,
);
