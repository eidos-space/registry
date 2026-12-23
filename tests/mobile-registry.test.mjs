import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"

test("publisher opt-in selects complete releases and changes invalidate the output", t => {
  const cwd = mkdtempSync(join(tmpdir(), "registry-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const script = "scripts/mobile-registry.mjs"
  cpSync(new URL("../" + script, import.meta.url), join(cwd, script))
  const run = (...args) => execFileSync(process.execPath, [script, ...args], { cwd, stdio: "pipe" })
  const source = JSON.parse(readFileSync(new URL("localized-plugin.registry.json", import.meta.url)))
  const [entry] = source.plugins
  const save = () => writeFileSync(join(cwd, "plugins.registry.json"), JSON.stringify(source))
  const output = () => JSON.parse(readFileSync(join(cwd, "plugins.mobile-v1.registry.json")))
  save()
  run()
  assert.deepEqual(output().plugins, [])
  entry.mobile = true
  save()
  assert.throws(() => run("--check"))
  run()
  run("--check")
  assert.deepEqual(output(), source)
  for (const value of [undefined, "false", null]) {
    entry.mobile = value
    save()
    assert.throws(run)
  }
})
