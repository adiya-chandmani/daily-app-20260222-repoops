# RepoOps (Daily App Builder — 2026-02-22)

**Trend:** “Agentic workflows” / AI-driven repository automation (e.g., GitHub Agentic Workflows preview + broader surge of AI agent workflow tools).

This repo is a tiny, shippable take on that trend: a **deterministic CLI** that generates useful GitHub Actions automations in an *agentic-workflow style* (plan → write files → validate), **without** depending on an LLM or external APIs.

## App goal (1 sentence)
Generate ready-to-commit GitHub Actions workflow files from simple presets, with a clear plan and basic YAML validation.

## Core features
1. **Preset generator:** `repoops init --preset <name>` writes workflow files into `.github/workflows/`.
2. **Agentic “plan” output:** `repoops plan --preset <name>` prints an execution plan + the files to be created.
3. **Workflow QA:** `repoops validate` parses YAML under `.github/workflows` and fails if invalid.

## Scope cuts (what this does NOT do)
- No real “AI agent” execution (no LLM calls, no autonomous code changes).
- No GitHub API operations (creating issues/labels/etc.). It only **generates files**.
- No GUI.

## Presets included
- `issue-triage` — PR labeler workflow + `.github/labeler.yml`
- `stale` — stale issue/PR closer workflow

## Requirements
- Node.js 20+ recommended

## Install
```bash
npm install
```

## Build
```bash
npm run build
```

## Run
From this repo (after build):

```bash
# List presets
node dist/index.js presets

# See what will be generated
node dist/index.js plan --preset stale

# Generate files into another repo
node dist/index.js init --preset stale --repo-root /path/to/your/repo

# Validate generated workflow YAML
node dist/index.js validate --repo-root /path/to/your/repo
```

## Test
```bash
npm test
```

## Notes on trend sourcing (Brave, multi-source)
Examples of sources found during trend collection (Feb 2026):
- InfoQ coverage around GitHub “agentic workflows” preview
- Broader market/education content on AI agents + workflow automation
- GitHub Blog posts discussing open-source + AI pressures

(See the build log / final summary message for specific URLs.)
