// src/index.ts
import { Command } from "commander";
import fs from "fs";
import path from "path";
import yaml from "js-yaml";
var PRESETS = {
  "issue-triage": {
    description: "Auto-label issues/PRs based on file paths and keywords.",
    files: {
      ".github/workflows/labeler.yml": {
        name: "Labeler",
        on: {
          pull_request_target: { types: ["opened", "synchronize", "reopened", "edited"] }
        },
        permissions: { contents: "read", pull_requests: "write" },
        jobs: {
          label: {
            runs_on: "ubuntu-latest",
            steps: [
              { uses: "actions/checkout@v4" },
              {
                uses: "actions/labeler@v5",
                with: { "repo-token": "${{ secrets.GITHUB_TOKEN }}" }
              }
            ]
          }
        }
      },
      ".github/labeler.yml": {
        "area:docs": ["README.md", "docs/**"],
        "area:ci": [".github/workflows/**"],
        "area:src": ["src/**"],
        "type:tests": ["test/**"]
      }
    }
  },
  stale: {
    description: "Mark and close stale issues/PRs.",
    files: {
      ".github/workflows/stale.yml": {
        name: "Close stale issues and PRs",
        on: { schedule: [{ cron: "0 1 * * *" }], workflow_dispatch: {} },
        permissions: { issues: "write", pull_requests: "write" },
        jobs: {
          stale: {
            runs_on: "ubuntu-latest",
            steps: [
              {
                uses: "actions/stale@v10",
                with: {
                  "days-before-stale": 30,
                  "days-before-close": 7,
                  "stale-issue-message": "This issue is stale because it has been open 30 days with no activity.",
                  "close-issue-message": "Closing due to inactivity.",
                  "stale-pr-message": "This PR is stale because it has been open 30 days with no activity.",
                  "close-pr-message": "Closing due to inactivity."
                }
              }
            ]
          }
        }
      }
    }
  }
};
function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}
function writeYamlFile(repoRoot, rel, obj) {
  const full = path.join(repoRoot, rel);
  ensureDir(path.dirname(full));
  const isYaml = rel.endsWith(".yml") || rel.endsWith(".yaml");
  const body = isYaml ? yaml.dump(obj, { lineWidth: 120 }) : JSON.stringify(obj, null, 2);
  fs.writeFileSync(full, body);
}
function listPresets() {
  return Object.keys(PRESETS).map((name) => ({ name, ...PRESETS[name] }));
}
function validateYamlString(s) {
  yaml.load(s);
}
var program = new Command();
program.name("repoops").description(
  "RepoOps: a tiny CLI for generating 'agentic workflow' style GitHub Actions automations (without an LLM)."
).version("0.1.0");
program.command("presets").description("List built-in workflow presets.").action(() => {
  for (const p of listPresets()) {
    console.log(`- ${p.name}: ${p.description}`);
  }
});
program.command("init").description("Write workflow files for a preset into the current repo.").requiredOption("-p, --preset <name>", "Preset name").option("-r, --repo-root <path>", "Repo root (default: cwd)", process.cwd()).option("--dry-run", "Print files instead of writing").action((opts) => {
  const preset = opts.preset;
  const p = PRESETS[preset];
  if (!p) {
    console.error(`Unknown preset: ${opts.preset}`);
    process.exit(2);
  }
  const repoRoot = path.resolve(opts.repoRoot);
  const entries = Object.entries(p.files);
  if (opts.dryRun) {
    for (const [rel, obj] of entries) {
      const isYaml = rel.endsWith(".yml") || rel.endsWith(".yaml");
      const body = isYaml ? yaml.dump(obj, { lineWidth: 120 }) : JSON.stringify(obj, null, 2);
      console.log(`
# ${rel}
${body}`);
    }
    return;
  }
  for (const [rel, obj] of entries) writeYamlFile(repoRoot, rel, obj);
  console.log(`Wrote ${entries.length} file(s) for preset '${preset}' to ${repoRoot}`);
});
program.command("validate").description("Validate YAML files under .github/workflows.").option("-r, --repo-root <path>", "Repo root (default: cwd)", process.cwd()).action((opts) => {
  const repoRoot = path.resolve(opts.repoRoot);
  const workflowsDir = path.join(repoRoot, ".github", "workflows");
  if (!fs.existsSync(workflowsDir)) {
    console.log("No .github/workflows directory found.");
    return;
  }
  const files = fs.readdirSync(workflowsDir).filter((f) => f.endsWith(".yml") || f.endsWith(".yaml")).map((f) => path.join(workflowsDir, f));
  let ok = true;
  for (const file of files) {
    try {
      const s = fs.readFileSync(file, "utf8");
      validateYamlString(s);
      console.log(`OK  ${path.relative(repoRoot, file)}`);
    } catch (e) {
      ok = false;
      console.error(`BAD ${path.relative(repoRoot, file)}
${e?.message ?? e}`);
    }
  }
  if (!ok) process.exit(1);
});
program.command("plan").description("Print what RepoOps would do for a preset (agentic workflow style plan).").requiredOption("-p, --preset <name>", "Preset name").action((opts) => {
  const preset = opts.preset;
  const p = PRESETS[preset];
  if (!p) {
    console.error(`Unknown preset: ${opts.preset}`);
    process.exit(2);
  }
  console.log(`Goal: add repository automation for '${preset}'.`);
  console.log("Plan:");
  console.log("  1) Create required directories (.github/workflows, etc.)");
  console.log("  2) Write workflow YAML files + supporting config");
  console.log("  3) Validate YAML syntax");
  console.log("  4) Commit and push to GitHub");
  console.log("\nFiles:");
  for (const rel of Object.keys(p.files)) console.log(`  - ${rel}`);
});
program.parse();
//# sourceMappingURL=index.js.map