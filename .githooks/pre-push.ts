import { execSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"

function run(command: string): string {
    return execSync(command, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
    }).trim()
}

function hasChanges(upstream: string, paths: string[]) {
    try {
        run(`git diff --quiet ${upstream}...HEAD -- ${paths.join(" ")}`)
        return false
    } catch {
        return true
    }
}

if (!existsSync("package.json")) {
    process.exit(0)
}

let upstream: string

try {
    upstream = run("git rev-parse --abbrev-ref --symbolic-full-name @{u}")
} catch {
    process.exit(0)
}

const watchedPaths = ["src", "package.json", "tsconfig.json", "tsconfig.*.json", "bun.lock"]

if (!hasChanges(upstream, watchedPaths)) {
    process.exit(0)
}

const oldPkg = JSON.parse(run(`git show ${upstream}:package.json`))

const newPkg = JSON.parse(readFileSync("package.json", "utf8"))

if (oldPkg.version === newPkg.version) {
    console.error()
    console.error("🚨 Version bump required!")
    console.error()
    console.error(`Current version: ${newPkg.version}`)
    console.error()
    console.error("You changed publishable files without changing the version.")
    console.error()
    console.error("Run one of:")
    console.error("  bun version patch")
    console.error("  bun version minor")
    console.error("  bun version major")
    console.error()

    process.exit(1)
}
