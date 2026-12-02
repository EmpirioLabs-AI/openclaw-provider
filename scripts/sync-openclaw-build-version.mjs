#!/usr/bin/env node
// Sets openclaw.build.openclawVersion in package.json to the OpenClaw release the
// plugin builds and tests against: the openclaw dev dependency installed in
// node_modules. ClawHub requires the field, and OpenClaw reports it as the
// version a plugin was built with. `npm run build` runs this first, so an update
// of the openclaw dev dependency carries the field with it.
//
// Exit codes: 0 the field is current (or was updated), 2 OpenClaw is not installed.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const packagePath = join(root, "package.json");

let installed;
try {
  installed = JSON.parse(readFileSync(join(root, "node_modules", "openclaw", "package.json"), "utf8")).version;
} catch {
  console.error("OpenClaw is not installed. Run `npm ci` first.");
  process.exit(2);
}
if (typeof installed !== "string" || !installed.trim()) {
  console.error("The installed OpenClaw package has no version.");
  process.exit(2);
}

const pkg = JSON.parse(readFileSync(packagePath, "utf8"));
const current = pkg.openclaw?.build?.openclawVersion;
if (current !== installed) {
  pkg.openclaw = pkg.openclaw ?? {};
  pkg.openclaw.build = { ...pkg.openclaw.build, openclawVersion: installed };
  writeFileSync(packagePath, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log(`openclaw.build.openclawVersion: ${current ?? "(none)"} -> ${installed}`);
}
