import { execFileSync } from "node:child_process";
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { releaseContext } from "./build-lib.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const sha = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: root,
  encoding: "utf8",
}).trim();
const context = releaseContext(process.env, sha);
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
function run(args) {
  execFileSync(npm, args, { cwd: root, stdio: "inherit" });
}
run(["ci"]);
run(["run", "typecheck"]);
run(["run", "build", "--", "--base", context.basePath]);
// Vite copies public/ verbatim, including this source-only directory marker.
await rm(path.join(root, "dist/assets/.gitkeep"), { force: true });

const notices = path.join(root, "dist/licenses");
await mkdir(notices, { recursive: true });
for (const [source, name] of [
  ["LICENSE", "PROJECT-MIT.txt"],
  ["README.md", "PROJECT-README.md"],
  ["ASSETS.md", "ASSET-SOURCES.md"],
  ["public/assets/LICENSES.txt", "ASSET-NOTICES.txt"],
  ["public/assets/OFL.txt", "FONT-OFL.txt"],
  ["node_modules/@babylonjs/core/license.md", "BABYLON-APACHE-2.0.md"],
  ["node_modules/@babylonjs/core/NOTICE.md", "BABYLON-NOTICE.md"],
  [
    "node_modules/@babylonjs/loaders/license.md",
    "BABYLON-LOADERS-APACHE-2.0.md",
  ],
  [
    "node_modules/@babylonjs/core/assets/Draco/draco.license",
    "BABYLON-DRACO.txt",
  ],
  [
    "node_modules/@babylonjs/core/assets/meshopt/meshopt.license",
    "BABYLON-MESHOPT.txt",
  ],
])
  await cp(path.join(root, source), path.join(notices, name));
await writeFile(
  path.join(notices, "SOURCE.txt"),
  `Furnace Choir\nSource revision: ${sha}\nSource: https://github.com/michael-nguyen79/babylonjs-boomer-shooter/tree/${sha}\nUpstream: https://github.com/oryn-dev/babylonjs-boomer-shooter\nBuild: Node.js 26; node .funnygames/build.mjs\nRelease: ${context.releaseId ?? "local"}\n`,
);
const files = (await readdir(notices, { withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => entry.name)
  .sort();
await writeFile(
  path.join(root, "dist/licenses.html"),
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Furnace Choir — licenses</title><style>body{max-width:56rem;margin:3rem auto;padding:0 1rem;font:18px/1.5 system-ui}</style><h1>Furnace Choir</h1><p>Original project, asset and Babylon.js notices.</p><ul>${files.map((name) => `<li><a href="licenses/${name}">${name}</a></li>`).join("")}</ul><p><a href="index.html">Return to game</a></p></html>`,
);
console.log(`Built babylonjs-boomer-shooter at ${context.basePath}`);
