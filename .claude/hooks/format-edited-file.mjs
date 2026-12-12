// PostToolUse hook: after Claude edits a file, format it with Biome.
// Claude Code sends the tool call as JSON on stdin. We read the edited path,
// run Biome on that one file, and always exit 0 so a formatting hiccup never
// blocks the edit. Biome's own config decides which files it touches.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

let input = "";
for await (const chunk of process.stdin) input += chunk;

try {
  const file = JSON.parse(input)?.tool_input?.file_path;
  // biome-ignore lint/suspicious/noUndeclaredEnvVars: Claude Code sets this, Turbo never sees it
  const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const bin = process.platform === "win32" ? "biome.cmd" : "biome";
  const biome = join(root, "node_modules", ".bin", bin);
  if (file && existsSync(file) && existsSync(biome)) {
    execFileSync(biome, ["check", "--write", "--no-errors-on-unmatched", file], {
      cwd: root,
      stdio: "ignore",
      timeout: 25_000,
      shell: process.platform === "win32",
    });
  }
} catch {
  // Lint errors Biome can't fix are left for `pnpm lint` to report.
}
process.exit(0);
