import assert from "node:assert/strict"
import { readFile, writeFile } from "node:fs/promises"

const source = new URL("../plugins.registry.json", import.meta.url)
const target = new URL("../plugins.mobile-v1.registry.json", import.meta.url)
const { schemaVersion, plugins } = JSON.parse(await readFile(source, "utf8"))
assert.equal(schemaVersion, 1)
const seen = new Set()
for (const plugin of plugins) {
  assert(!seen.has(plugin.id), `Duplicate plugin: ${plugin.id}`)
  seen.add(plugin.id)
  assert.equal(typeof plugin.mobile, "boolean", `Declare mobile support for ${plugin.id}`)
  assert(!(plugin.mobile && plugin.kind === "theme"), "Themes require Lite")
}
const catalog = { schemaVersion, plugins: plugins.filter(entry => entry.mobile) }
const output = JSON.stringify(catalog, null, 2) + "\n"
if (process.argv.includes("--check")) {
  assert(output === await readFile(target, "utf8"),
    "Run node scripts/mobile-registry.mjs to refresh the mobile catalog")
} else {
  await writeFile(target, output)
}
