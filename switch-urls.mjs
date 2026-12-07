// Switches every site between its local test address and its live address, then rebuilds
// each network. Run: node switch-urls.mjs live   (or: node switch-urls.mjs local)
// The addresses are in sites.json. Change a "live" address there if a host name is taken.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const target = process.argv[2];
if (target !== "live" && target !== "local") {
  console.error("Usage: node switch-urls.mjs live|local");
  process.exit(2);
}
const from = target === "live" ? "local" : "live";
const sites = JSON.parse(readFileSync(new URL("./sites.json", import.meta.url), "utf8"));
const root = new URL(".", import.meta.url).pathname;
const skip = new Set(["runtime", "fonts", "img", ".well-known", "node_modules", ".git"]);
const kinds = /\.(html|js|mjs|json|hocon)$/;

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (!skip.has(name)) walk(path, out);
    } else if (kinds.test(name) && name !== "sites.json") {
      out.push(path);
    }
  }
  return out;
}

let changed = 0;
for (const site of Object.keys(sites)) {
  for (const file of walk(join(root, site), [])) {
    let text = readFileSync(file, "utf8");
    const before = text;
    for (const urls of Object.values(sites)) {
      text = text.split(urls[from]).join(urls[target]);
    }
    if (text !== before) {
      writeFileSync(file, text);
      changed += 1;
    }
  }
}
console.log(`Switched ${changed} files to ${target} addresses.`);
const build = process.env.BUILD_NETWORK || join(root, "tools/agentify-website/scripts/build_network.mjs");
for (const site of Object.keys(sites)) {
  const dir = join(root, site);
  const hocon = readdirSync(dir).find((name) => name.endsWith(".hocon"));
  execFileSync("node", [build, join(dir, hocon), "--manifest", join(dir, "agent-manifest.json")], { stdio: "inherit" });
}
