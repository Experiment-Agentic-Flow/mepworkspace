# GitHub Copilot Configuration & Automation

> Central hub for AI-assisted development workflows, code generation templates, and workspace standards

## 📁 Directory Structure

```text
.github/
├── README.md                    # This file - navigation and overview
├── copilot-instructions.md      # Main Copilot configuration entry point
├── chatmodes/                   # Custom chat modes for specialized tasks
├── instructions/                # Workflow processes and guidelines
├── prompts/                     # AI generation prompts and templates
└── templates/                   # Reusable output format templates
```

## 🎯 Quick Navigation

### For Developers

- **Getting Started**: Read [`copilot-instructions.md`](copilot-instructions.md)
- **Code Templates**: Browse [`prompts/snippet-ts.prompt.md`](prompts/snippet-ts.prompt.md)
- **Security Guidelines**: Review [`instructions/security.instructions.md`](instructions/security.instructions.md)
- **Nx Architecture**: Understand [`instructions/nx.instructions.md`](instructions/nx.instructions.md)

### For AI/Copilot

- **Main Config**: [`copilot-instructions.md`](copilot-instructions.md) (auto-loaded)
- **Workspace Context**: [`instructions/workspace-context.instructions.md`](instructions/workspace-context.instructions.md)
- **Available Commands**: See [Quick Commands](#-quick-commands) below

---

## 📚 File Inventory

### 🎛️ Core Configuration

| File | Purpose | Used By |
|------|---------|---------|
| [`copilot-instructions.md`](copilot-instructions.md) | **Main entry point** - references all other configs, defines Angular 20+ standards, quick commands | GitHub Copilot (auto-loaded) |

### 💬 Chat Modes

| File | Purpose | Trigger |
|------|---------|---------|
| [`chatmodes/angular-reviewer.chatmode.md`](chatmodes/angular-reviewer.chatmode.md) | Specialized code review mode with Nx layering, Angular patterns, security, and performance analysis | `/review`, `/review branch`, `/review pr` commands |

### 📖 Instructions (Workflows & Guidelines)

| File | Lines | Purpose | Entry Point |
|------|-------|---------|-------------|
| [`instructions/workspace-context.instructions.md`](instructions/workspace-context.instructions.md) | ~100 | Monorepo structure, naming conventions, app/lib inventory | Referenced by `copilot-instructions.md` |
| [`instructions/security.instructions.md`](instructions/security.instructions.md) | ~150 | Security patterns, XSS prevention, CSRF, auth/authz guidelines | Referenced by `copilot-instructions.md` |
| [`instructions/nx.instructions.md`](instructions/nx.instructions.md) | ~200 | Nx layering rules, library types, dependency graph, generation strategy | Referenced by `copilot-instructions.md` |
| [`instructions/create-prd.instructions.md`](instructions/create-prd.instructions.md) | ~700 | **AI-powered PRD generation workflow** - end-to-end automation from Jira ticket to committed PRD | `/create-prd <JIRA-KEY>` command |

### 🤖 Prompts (AI Generation)

| File | Lines | Purpose | Used By |
|------|-------|---------|---------|
| [`prompts/snippet-ts.prompt.md`](prompts/snippet-ts.prompt.md) | ~150 | TypeScript/Angular code templates (components, services, tests) | `/snippet component`, `/snippet service`, `/snippet test` |
| [`prompts/review-branch-changes.prompt.md`](prompts/review-branch-changes.prompt.md) | ~100 | Branch comparison and change review guidance | `/review branch` command |
| [`prompts/generate-prd-system.prompt.md`](prompts/generate-prd-system.prompt.md) | ~300 | AI system prompt for generating implementation-ready PRDs from Jira tickets | `create-prd.instructions.md` Step 3 |

### 📄 Templates (Reusable Formats)

| File | Lines | Purpose | Used By |
|------|-------|---------|---------|
| [`templates/jira-prd-comment.template.md`](templates/jira-prd-comment.template.md) | ~45 | Formatted Jira comment with PRD summary, quality metrics, branch links | `create-prd.instructions.md` Step 5 |
| [`templates/technical-context.template.md`](templates/technical-context.template.md) | ~50 | Structured technical context document (domain, architecture, patterns, constraints) | `create-prd.instructions.md` Step 2 |
| [`templates/validation-report.template.md`](templates/validation-report.template.md) | ~30 | PRD quality validation reporting format | `create-prd.instructions.md` Step 6 |

---

## 🚀 Quick Commands

### Code Generation

| Command | Description | Configuration |
|---------|-------------|---------------|
| `/snippet component` | Generate Angular standalone component | `prompts/snippet-ts.prompt.md` |
| `/snippet service` | Create service with proper DI patterns | `prompts/snippet-ts.prompt.md` |
| `/snippet test` | Generate component test boilerplate | `prompts/snippet-ts.prompt.md` |
| `/npx nx generate` | Access Nx code generation | `instructions/nx.instructions.md` |

### Code Review & Quality

| Command | Description | Configuration |
|---------|-------------|---------------|
| `/review` | General code review of current file/staged changes | `chatmodes/angular-reviewer.chatmode.md` |
| `/review performance` | Performance bottleneck analysis | `chatmodes/angular-reviewer.chatmode.md` |
| `/review security` | Security vulnerability scan | `chatmodes/angular-reviewer.chatmode.md` |
| `/review best-practices` | Angular best practices suggestions | `chatmodes/angular-reviewer.chatmode.md` |
| `/review accessibility` | Accessibility (a11y) review | `chatmodes/angular-reviewer.chatmode.md` |
| `/review complexity` | Code complexity & refactoring opportunities | `chatmodes/angular-reviewer.chatmode.md` |
| `/review branch` | Comprehensive branch review vs develop | `prompts/review-branch-changes.prompt.md` |
| `/review pr <id>` | Review specific pull request (Bitbucket) | `chatmodes/angular-reviewer.chatmode.md` |

### Automation

| Command | Description | Configuration |
|---------|-------------|---------------|
| `/create-prd <JIRA-KEY>` | Generate implementation-ready PRD from Jira ticket | `instructions/create-prd.instructions.md` |
| `/refactor` | Get refactoring suggestions | `chatmodes/angular-reviewer.chatmode.md` |
| `/doc generate` | Create component/service documentation | `chatmodes/angular-reviewer.chatmode.md` |
| `/commit` | Generate conventional commit message | `chatmodes/angular-reviewer.chatmode.md` |
| `/scan secrets` | Check for committed credentials | `chatmodes/angular-reviewer.chatmode.md` |
| `/fix pr <id>` | Fix review comments on specific PR | `chatmodes/angular-reviewer.chatmode.md` |

---

## 🔄 Workflow Dependencies

### PRD Generation Workflow

```text
/create-prd <JIRA-KEY>
    ↓
instructions/create-prd.instructions.md (orchestrator)
    ├─→ Step 1: Fetch Jira (mcp-atlassian)
    ├─→ Step 2: Gather Context
    │      └─→ templates/technical-context.template.md
    ├─→ Step 3: Generate PRD
    │      └─→ prompts/generate-prd-system.prompt.md
    ├─→ Step 4: Git Operations
    ├─→ Step 5: Update Jira
    │      └─→ templates/jira-prd-comment.template.md
    └─→ Step 6: Validate PRD
           ├─→ chatmodes/angular-reviewer.chatmode.md
           └─→ templates/validation-report.template.md
```

### Code Review Workflow

```text
/review [target]
    ↓
chatmodes/angular-reviewer.chatmode.md
    ├─→ Loads: instructions/nx.instructions.md (layering rules)
    ├─→ Loads: instructions/security.instructions.md (security patterns)
    ├─→ Loads: instructions/workspace-context.instructions.md (domain context)
    └─→ Applies: Angular 20+ patterns from copilot-instructions.md
```

### Code Generation Workflow

```text
/snippet [type]
    ↓
prompts/snippet-ts.prompt.md
    ├─→ References: copilot-instructions.md (Angular 20+ patterns)
    └─→ References: instructions/nx.instructions.md (library structure)
```

---

## 🛠️ Maintenance Guide

### Adding New Workflows

1. **Create instruction file**: `instructions/{workflow-name}.instructions.md`
2. **Add system prompt** (if AI generation needed): `prompts/{workflow-name}-system.prompt.md`
3. **Add templates** (if structured output needed): `templates/{workflow-name}-*.template.md`
4. **Update this README**: Add to relevant tables above
5. **Reference in main config**: Link from `copilot-instructions.md` if it's a common workflow

### File Size Guidelines

| File Type | Target Size | Max Size |
|-----------|-------------|----------|
| Instructions | 300-700 lines | 1000 lines |
| Prompts | 200-400 lines | 600 lines |
| Templates | 30-100 lines | 150 lines |
| Chat Modes | 400-800 lines | 1200 lines |

**When to split**: If a file exceeds max size, extract:

- Reusable templates → `templates/`
- AI prompts → `prompts/`
- Sub-workflows → separate instruction files

### Versioning Strategy

For breaking changes to prompts or instructions:

```text
prompts/
├── generate-prd-system.prompt.md        # Current version
└── generate-prd-system.v1.prompt.md     # Legacy (if needed)
```

Update references in instruction files when versions change.

---

## 📊 Configuration Matrix

### Angular Version Compatibility

| Config File | Angular 20+ | Angular 18-19 | Angular <18 |
|-------------|-------------|---------------|-------------|
| `copilot-instructions.md` | ✅ Primary | ⚠️ Partial | ❌ Legacy |
| `prompts/snippet-ts.prompt.md` | ✅ Primary | ⚠️ Partial | ❌ Legacy |

**Note**: All configurations assume Angular 20+ (standalone, signals, modern control flow).

### Nx Version Compatibility

| Config File | Nx 21+ | Nx 19-20 | Nx <19 |
|-------------|--------|----------|--------|
| `instructions/nx.instructions.md` | ✅ Primary | ⚠️ Compatible | ❌ Outdated |

---

## 🔗 External Dependencies

### Required Tools

- **Nx MCP Server**: For workspace analysis (`nx_workspace`, `nx_project_details`)
- **Bitbucket MCP Server**: For PR reviews (`mcp_bitbucket_*` tools)
- **MCP-Atlassian**: For Jira integration (`mcp-atlassian_jira_*` tools)
- **Angular Reviewer**: Custom chat mode for code quality analysis

### Optional Integrations

- GitHub Copilot Chat (for `/` commands)
- VS Code terminal integration (for git operations)

---

## 📝 Contributing

When adding or modifying configuration files:

1. ✅ Follow single responsibility principle (one file = one purpose)
2. ✅ Add frontmatter with `applyTo` and `description` fields
3. ✅ Document dependencies and references clearly
4. ✅ Update this README with new entries
5. ✅ Test with actual workflows before committing
6. ✅ Keep templates under 150 lines
7. ✅ Use clear, descriptive file names

### Naming Conventions

```text
instructions/{action}-{target}.instructions.md
prompts/{action}-{target}-system.prompt.md
templates/{output-type}-{context}.template.md
chatmodes/{mode-name}.chatmode.md
```

---

## 📞 Support

- **Documentation Issues**: Check `copilot-instructions.md` first
- **Workflow Questions**: Review relevant instruction file
- **Bug Reports**: Include affected config files and commands used
- **Feature Requests**: Describe use case and proposed file structure

---

**Last Updated**: November 2025  
**Workspace Version**: Angular 20+, Nx 21.2.1  
**Maintainer**: MEP Workspace Team
