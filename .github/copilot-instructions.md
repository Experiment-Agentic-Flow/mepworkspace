# GitHub Copilot Configuration for MEP Workspace

> Global context for the Angular monorepo (Mechanical, Electrical, and Plumbing solutions).

## Tech Stack & Architecture

- **Tech Stack:** Angular 21.1.6, Nx 22.3.3, RxJS 7.8+, TypeScript, npm
- **Core Patterns:** Angular 21+ Standalone components, signals for local state, NgRx for global state. Nx Feature/UI/data-access layering.
- **Naming Conventions:**
  - Components: PascalCase + `Component` suffix
  - Services: PascalCase + `Service` suffix
  - Interfaces: PascalCase + `I` prefix
  - Modules: PascalCase + `Module` suffix

## Workspace Structure

- `apps/`: Standalone applications (hcui, livecount, ecui, etc.) or end to end application test projects (hcui-e2e, etc.)
- `libs/`: Shared libraries and feature modules
- `tools/`: Development and workspace tools
- `automation/`: Testing and automation scripts

## Testing

- **Companion specs are mandatory:** when you create a new exported class (component, service, directive, pipe, guard, effect, reducer, facade, selector) or change its public surface, create/update the co-located `*.spec.ts` in the same change. See [`instructions/spec-companion.instructions.md`](instructions/spec-companion.instructions.md).
- **Coverage:** the workspace enforces 100% branches/functions/lines/statements. Conventions live in [`skills/unit-testing/SKILL.md`](skills/unit-testing/SKILL.md); prohibited patterns in [`instructions/testing.instructions.md`](instructions/testing.instructions.md).

## Repository Configuration

- **Bitbucket Project:** `MP` | **Repository:** `mepworkspace`

> PR review commands: `/review pr <id>`, `/fix pr <id>` — requires eTools MCP (see README).

---

<!-- rtk-instructions v2 -->

# RTK — Token-Optimized CLI

**rtk** is a CLI proxy that filters and compresses command outputs, saving 60-90% tokens.

## Rule

Always prefix shell commands with `rtk`:

```bash
# Instead of:              Use:
git status                 rtk git status
git log -10                rtk git log -10
cargo test                 rtk cargo test
docker ps                  rtk docker ps
kubectl get pods           rtk kubectl get pods
```

## Meta commands (use directly)

```bash
rtk gain              # Token savings dashboard
rtk gain --history    # Per-command savings history
rtk discover          # Find missed rtk opportunities
rtk proxy <cmd>       # Run raw (no filtering) but track usage
```

<!-- /rtk-instructions -->
