---
applyTo: '**/*'
description: 'AI-powered workflow for generating implementation-ready PRDs from Jira tickets'
---

# AI-Powered PRD Generation

This workflow automates the generation of a Product Requirements Document (PRD) or detailed technical plan from a Jira ticket, integrates it into a new feature branch, and updates the ticket with the plan.

## Overview

The `/create-prd` command orchestrates a complete PRD generation workflow:

1. Fetch Jira ticket details
2. Analyze codebase for technical context
3. Generate comprehensive PRD using AI
4. Validate PRD quality with Angular Reviewer
5. Create feature branch and commit PRD
6. Update Jira ticket with attachment and summary

## Command Usage

```
/create-prd <JIRA_TICKET_KEY>
```

**Example**:
```
/create-prd HON-123
```

This command will:
1. Fetch the Jira ticket details from the specified ticket key
2. Generate a comprehensive PRD/Technical Plan using AI
3. Create a feature branch with the appropriate naming convention
4. Commit the PRD to the branch
5. Push the branch to remote
6. **Validate the PRD using `/review` command for quality assurance**
7. **Iterate on issues if validation score is acceptable but needs improvement**
8. **Abort if validation reveals critical quality issues**
9. Update the Jira ticket with the PRD attachment and a comment (if validation passes)

## Prerequisites

- **Jira Ticket Key**: The process requires a specific Jira Ticket Key (e.g., `HON-123`)
- **Tools**: Access to `mcp-atlassian` (for Jira interactions)
- **Local Git Repository**: The Copilot must be operating within a checked-out, up-to-date local copy of the relevant repository

## Step 1: Retrieve Jira Ticket Details

### Action
Use the `mcp-atlassian` connector to fetch the relevant data from the Jira ticket.

### Command
`mcp-atlassian:get_issue`

### Input
The Jira Ticket Key (e.g., `HON-123`)

### Data Extraction
Extract the following essential fields from the Jira response:
- `key` (Ticket ID)
- `summary` (Title)
- `description` (Full details/user story)
- `status`

### Preparation
Combine the summary and description into a single, comprehensive text string (`JIRA_INPUT_TEXT`) to be used in subsequent analysis.

## Step 2: Gather Technical Context

### Purpose

Analyze the codebase to inform PRD generation with concrete architectural patterns, existing implementations, and technical constraints.

### Workflow

1. **Domain Identification**
   - Use `nx_workspace` to map Jira keywords to affected domains/apps
   - Common mappings: `hcui` (EstimationMEP), `livecount` (LiveCount), `ecui` (Electric Cloud), `electricaldomain`, `shared`, `fabui`, `spdui`, `sxmobile`, `vendorweb3d`
   - Load domain-specific `.copilotrc` files for terminology using `file_search`

2. **Architectural Discovery**
   - Use `nx_project_details` for affected projects to understand current structure
   - Use `nx_visualize_graph` to understand dependencies and identify coupling risks
   - Validate against `.github/instructions/nx.instructions.md` layering rules

3. **Pattern Analysis**
   - Use `semantic_search` with queries: "{domain} state management", "{feature} component patterns"
   - Use `grep_search` for Angular patterns: `signal\(|computed\(|@if|@for|@defer` (modern) vs `\*ngIf|\*ngFor` (legacy)
   - Identify state management approach: NgRx stores, signals, or hybrid

4. **Similar Feature Detection**
   - Use `semantic_search` with Jira description keywords to locate analogous implementations
   - Identify reusable components, services, or patterns that can serve as templates

5. **Technical Constraints**
   - Check `package.json` for dependency versions (Angular, RxJS, NgRx, DevExtreme, Wijmo)
   - **Extract Version Information**:
     - Read `package.json` at workspace root
     - Extract `@angular/core` version → store as `ANGULAR_VERSION`
     - Extract `nx` version → store as `NX_VERSION`
     - Extract `rxjs` version → store as `RXJS_VERSION`
   - Review affected `project.json` for custom build/test configurations
   - Note third-party library usage and licensing requirements

6. **Security & Performance Context**
   - Reference `.github/instructions/security.instructions.md` for applicable patterns
   - Identify performance-critical areas (large lists, real-time updates, complex calculations)
   - **Security Context Gathering** (CRITICAL):
     - Identify existing authentication patterns (guards used in similar features)
     - Document authorization patterns (permission checks, RBAC)
     - List input validation approaches (form validators, sanitizers)
     - Note XSS prevention patterns (DomSanitizer usage, safe bindings)
     - Identify user input points (forms, search, file uploads)
     - Document sensitive data handling practices (PII, credentials)
     - Review past security incidents in similar features

### Output Format

> **Template**: `.github/templates/technical-context.template.md`

Compile findings into a structured Technical Context document with:
- Domain classification and affected projects
- Current architecture and library structure
- Existing patterns (components, state management, routing)
- Code examples and references to similar features
- Technical constraints and dependencies (with version placeholders)
- Security context (authentication, authorization, input validation patterns)
- Risks and considerations

**Important**: Replace version placeholders in the technical context:
- `{{ANGULAR_VERSION}}` → Extracted `@angular/core` version
- `{{NX_VERSION}}` → Extracted `nx` version
- `{{RXJS_VERSION}}` → Extracted `rxjs` version

## Step 3: Generate the Product Requirements Document (PRD)

### Action

Use the PRD generation system instruction to transform the Jira ticket and technical context into a comprehensive, implementation-ready PRD.

> **System Instruction**: `.github/prompts/generate-prd-system.prompt.md`

### Input

**User Prompt**:

```text
Generate a detailed, implementation-ready PRD/Technical Plan based on the following information:

## Jira Ticket Details
{{JIRA_INPUT_TEXT}}

## Technical Context from Codebase Analysis
{{TECHNICAL_CONTEXT}}

Provide specific file paths, component names, and architectural patterns that should be followed. Include concrete implementation guidance based on the existing codebase patterns discovered.
```

### Response Handling

- Store the resulting Markdown content as `GENERATED_PRD_CONTENT`
- Define the target filename: `PRD-{TicketKey}-Plan.md`

### Quality Gates

Before proceeding to git operations, the generated PRD will be validated in Step 6 using the Angular Reviewer chatmode.

## Step 4: Git Feature Branch Creation and PRD Commit

### Branch Naming Convention

Pattern: `{prefix}{JIRA-KEY}`

- Bug/Defect → `bugfix/`
- Hotfix → `hotfix/`
- Story/Task/Feature/Epic → `feature/`

Examples: `bugfix/HON-123`, `hotfix/HON-456`, `feature/HON-789`
### Workflow

1. **Preflight Checks**
   - Ensure clean state, fetch latest develop
   - Check if branch already exists (prompt user if yes)

2. **Branch Creation**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b {branch-name}
   ```

3. **Write PRD File**
   - File: `PRD-{TicketKey}-Plan.md` (repo root)
   - Content: `GENERATED_PRD_CONTENT` + validation results (template: `.github/templates/validation-report.template.md`)

4. **Commit & Push**
   - Commit message (conventional commits):
     ```
     docs({JIRA-KEY}): Add AI-generated PRD
     
     - Quality: {score}/100, Complexity: {points}SP, Risk: {risk-level}
     - Jira: {JIRA-KEY}
     ```
   - Push: `git push -u origin {branch-name}`

5. **Construct Branch URL**
   - Bitbucket: `https://bitbucket.trimble.tools/projects/MP/repos/mepworkspace/browse?at=refs%2Fheads%2F{branch-name}`

### Error Recovery

- **Branch exists** → Prompt (overwrite/rename/cancel)
- **Push fails** → Warn, keep local commit for manual retry
- **Commit fails** → Rollback: `git reset --hard && git checkout develop && git branch -D {branch-name}`

### Success Confirmation

```
✅ PRD Generation Complete

**Branch Created**: {branch-name}
**PRD File**: PRD-{TicketKey}-Plan.md
**Quality Score**: {score}/100
**Complexity**: {points} story points
**Risk**: {risk-level}

**View Branch**: {FEATURE_BRANCH_URL}

**Next Steps**:
1. Review the PRD in the branch
2. Update Jira ticket with PRD attachment
3. Share with team for grooming/refinement
4. Begin implementation once approved
```

## Step 5: Update Jira Ticket

### Prerequisites

- Jira MCP server (`mcp-atlassian`) available
- Write permissions to ticket

### Actions

1. **Attach PRD**

   ```typescript
   mcp_mcp-atlassian_jira_update_issue({
     issue_key: "{JIRA-KEY}",
     fields: {},
     attachments: "PRD-{TicketKey}-Plan.md"
   })
   ```

2. **Add Summary Comment**

   > **Template**: `.github/templates/jira-prd-comment.template.md`

   Key elements: Quality score, branch link, complexity estimate, next steps

   ```typescript
   mcp_mcp-atlassian_jira_add_comment({
     issue_key: "{JIRA-KEY}",
     comment: "{formatted-comment-from-template}"
   })
   ```

3. **Optional Status Transition**

   If ticket is in "Backlog"/"To Do", optionally transition to "Refinement" (if available)

### Error Handling

- **Attachment fails** → Warn, provide branch URL
- **Comment fails** → Output template for manual paste
- **Both fail** → Full manual instructions + retry command

### Success Confirmation

```
✅ Jira Ticket Updated

**Ticket**: {JIRA-KEY}
**Title**: {ticket-summary}

**Updates Applied**:
✅ PRD attached: PRD-{TicketKey}-Plan.md
✅ Comment added with summary and branch link
{✅ Status transitioned to: Refinement} (if applicable)

**View Ticket**: https://jira.trimble.tools/browse/{JIRA-KEY}
```

### Partial Success Handling

If attachment succeeds but comment fails:
```
⚠️ Partial Success

**Ticket**: {JIRA-KEY}
✅ PRD attached successfully
❌ Failed to add comment (Error: {error-message})

**Manual Action Required**:
Add this comment to the ticket manually:
{formatted-comment-body}

**View Ticket**: https://jira.trimble.tools/browse/{JIRA-KEY}
```

### Complete Failure Handling

If both attachment and comment fail:
```
❌ Jira Update Failed

**Ticket**: {JIRA-KEY}
❌ Failed to attach PRD (Error: {error-message})
❌ Failed to add comment (Error: {error-message})

**PRD Available Locally**:
- File: PRD-{TicketKey}-Plan.md
- Branch: {branch-name}
- URL: {FEATURE_BRANCH_URL}

**Manual Actions Required**:
1. Go to: https://jira.trimble.tools/browse/{JIRA-KEY}
2. Attach the PRD file from your local repository
3. Add a comment with the summary (see console output above)

**Retry Command**:
/attach-prd {JIRA-KEY}
```

## Step 6: PRD Validation

### Purpose

Validate generated PRD using the Angular Reviewer to ensure quality, accuracy, and adherence to standards.

> **Review Mode**: `.github/chatmodes/angular-reviewer.chatmode.md`

### Action

**Command**: `/review PRD-{TicketKey}-Plan.md`

The Angular Reviewer will assess:

- **Completeness**: All required sections, acceptance criteria, test strategy
- **Technical Accuracy**: Angular 20+ patterns, Nx layering, dependencies
- **Architectural Compliance**: Library types, no forbidden dependencies
- **Security & Best Practices**: Security requirements, performance, accessibility
- **Implementation Clarity**: Actionable steps, specific file paths, code examples
- **Security Analysis** (MANDATORY): Presence of Section 5 with explicit threat vector identification

**Critical Validation Checkpoint**:
- PRD MUST include Section 5 (Security Analysis) with explicit threat vectors identified
- Missing or incomplete security analysis = Critical severity issue
- Triggers ABORT workflow if not addressed

### Quality Gate Decision

| Scenario | Condition | Action |
|----------|-----------|--------|
| **A: High Quality** | Score ≥80, no Critical issues | ✅ PROCEED to Final Confirmation |
| **B: Minor Issues** | Score 60-79 or 1-2 High issues | ⚠️ ITERATE (max 2 cycles): Apply fixes, re-commit, re-validate |
| **C: Poor Quality** | Score <60 or any Critical issues | ❌ ABORT: Preserve PRD in branch, request human review |

### Risk Scoring Methodology

The risk score is calculated using a weighted formula that evaluates multiple dimensions of the proposed changes:

**Formula**:
```
Risk Score = Base + Complexity + Violations + Security + Testing
           = 20 + 5×log₁₀(lines_added + 1) + 10×violations + 8×security_issues + 4×missing_tests
```

**Parameter Definitions**:

| Parameter | Description | Weight | Rationale |
|-----------|-------------|--------|-----------|
| **Base** | Minimum risk baseline | 20 points | Any change carries inherent integration risk |
| **Complexity** | `5 × log₁₀(lines_added + 1)` | Logarithmic | Large changes are risky but not linearly; diminishing returns |
| **Violations** | Architectural/pattern violations | 10 pts each | High impact; violates established standards |
| **Security** | Security issues detected | 8 pts each | Critical; potential vulnerabilities or exploits |
| **Testing** | Missing test coverage | 4 pts each | Moderate; increases regression risk |

**Risk Level Classification**:

| Score Range | Risk Level | Interpretation | Required Actions |
|-------------|-----------|----------------|------------------|
| **0-25** | 🟢 **Low** | Standard feature work | Normal review process |
| **26-35** | 🟡 **Moderate** | Complex or cross-cutting | Senior dev review, extra testing |
| **36-45** | 🟠 **High** | Significant architectural impact | Architecture review, phased rollout |
| **46+** | 🔴 **Critical** | Major system changes | Mandatory arch review, POC/spike first, detailed risk mitigation plan |

**Calculation Examples**:

1. **Small Feature** (100 lines, 0 violations, 0 security, 0 missing tests)
   - Score = 20 + 5×log₁₀(101) + 0 + 0 + 0 = 20 + 10 = **30 (Moderate)**

2. **Medium Feature** (500 lines, 2 violations, 0 security, 1 missing test)
   - Score = 20 + 5×log₁₀(501) + 20 + 0 + 4 = 20 + 13.5 + 20 + 4 = **57.5 (Critical)**

3. **Large Clean Feature** (2000 lines, 0 violations, 0 security, 0 missing tests)
   - Score = 20 + 5×log₁₀(2001) + 0 + 0 + 0 = 20 + 16.5 = **36.5 (High)**

4. **Small Security Issue** (50 lines, 0 violations, 1 security, 0 missing tests)
   - Score = 20 + 5×log₁₀(51) + 0 + 8 + 0 = 20 + 8.5 + 8 = **36.5 (High)**

**Usage in Workflow**:
- Risk score is calculated automatically during validation (Step 6)
- Reported in Final Confirmation summary
- Used to determine if architectural review is required
- Included in Jira comment for team visibility

**References**:
- Risk reporting format: `.github/templates/validation-report.template.md`
- Jira comment template: `.github/templates/jira-prd-comment.template.md`

### Iteration Process (Scenario B)

1. Apply suggested patches using `replace_string_in_file`
2. Commit: `git commit -m "docs({JIRA-KEY}): improve PRD based on validation"`
3. Push: `git push origin {branch-name}`
4. Re-validate: `/review PRD-{TicketKey}-Plan.md`
5. Stop after 2 iterations or when score ≥80

### Abort Criteria (Scenario C)

Use `.github/templates/validation-report.template.md` to format failure report.

Provide actionable remediation guidance:

- Enhance Jira ticket details
- Split into smaller tickets
- Schedule architectural design session
- Manual PRD enhancement required
```
❌ PRD Validation FAILED - Quality Gate Not Met

**Review Score**: {score}/100
**Critical Issues**: {count}
**High Issues**: {count}
**Quality Gate**: FAILED - Human review required

═══════════════════════════════════════════════════════════════

🚨 CRITICAL FINDINGS

{List each Critical finding with:
  - Section/Line reference
  - Description
  - Required action
}

⚠️  HIGH PRIORITY FINDINGS

{List each High severity finding with:
  - Section/Line reference
  - Description
  - Suggested fix
}

═══════════════════════════════════════════════════════════════

📋 REMEDIATION PLAN

The generated PRD requires significant improvement before implementation.

**Immediate Actions Required**:
1. Review the PRD file: PRD-{TicketKey}-Plan.md (in branch {branch-name})
2. Address all Critical findings listed above
3. Consider these potential root causes:
   - Jira ticket lacks sufficient detail → Enhance ticket description
   - Complex feature requiring architectural design → Schedule design session
   - Missing context in codebase analysis → Re-run with focused searches
   - Ambiguous requirements → Clarify with product owner

**Options**:
A. **Manual Enhancement**: Edit PRD-{TicketKey}-Plan.md directly in the branch
B. **Re-generate**: Fix Jira ticket and run: /create-prd {JIRA-KEY} --verbose
C. **Split Feature**: Break into smaller tickets and generate separate PRDs
D. **Architectural Spike**: Create a technical spike ticket first

**Support**:
- PRD Location: {FEATURE_BRANCH_URL}
- Review Results: Available in chat history above
- Guidance: .github/instructions/create-prd.instructions.md

═══════════════════════════════════════════════════════════════

⛔ WORKFLOW ABORTED

This workflow has been halted pending PRD quality improvement.
Do not proceed to implementation without addressing the findings above.
```

**Jira Update** (Add warning comment):
```markdown
⚠️ **PRD Validation Alert**

The auto-generated PRD has been flagged during quality review and requires human intervention before proceeding.

**Validation Score**: {score}/100 ❌
**Critical Issues**: {count}
**Status**: ⛔ BLOCKED - Do not implement without PRD review

**PRD Location**: [{branch-name}]({FEATURE_BRANCH_URL})

**Next Steps**:
1. Review detailed findings in GitHub Copilot chat
2. Address critical issues identified
3. Enhance PRD manually or re-generate
4. Re-validate with: `/review PRD-{TicketKey}-Plan.md`

---
*Automated Quality Gate Failed - Manual Review Required*
```

### 4. Iteration Limit

**Maximum Iterations**: 2 automatic improvement cycles

**Rationale**: 
- After 2 iterations, if quality gate still not met, the issue is likely structural (bad requirements, missing context, architectural complexity)
- Human judgment required to determine path forward

**After Max Iterations**:
```
⚠️  PRD Validation - Maximum Iterations Reached

**Iterations Completed**: 2
**Current Score**: {score}/100
**Status**: Requires manual intervention

The PRD has been improved but still does not meet the quality threshold.
This typically indicates:
- Requirements need clarification from stakeholders
- Feature complexity requires architectural design session
- Ticket should be split into smaller, focused stories

**PRD Status**: Committed to branch {branch-name} with improvements applied
**Recommendation**: Schedule grooming session to refine requirements

Proceeding to Final Confirmation with quality warnings...
```

### Error Handling

| Error | Cause | Action |
|-------|-------|--------|
| Review command fails | Angular Reviewer unavailable | Warn and skip validation: "⚠️ Unable to validate PRD. Manual review recommended." → Proceed |
| PRD file not found | File path incorrect | Abort: "❌ PRD file not found at expected location. Check branch {branch-name}." |
| Review timeout | Large PRD file | Retry once, then warn: "⚠️ Review timeout. Perform manual validation." → Proceed |
| Cannot re-commit after fixes | Git error | Abort: "❌ Failed to commit PRD improvements. Manual intervention required." |

### Success Criteria

For the validation step to be considered successful:
- ✅ Review command executed without errors
- ✅ Quality score assessed and documented
- ✅ Decision logic applied (Proceed/Iterate/Abort)
- ✅ If iteration needed, improvements applied and re-validated
- ✅ Final quality status clear (Pass/Warn/Fail)

## Final Confirmation

### Success Summary

Report the successful completion of the workflow with comprehensive details:

```
🎉 PRD Generation Workflow Complete!

═══════════════════════════════════════════════════════════════

📋 JIRA TICKET
  Ticket: {JIRA-KEY}
  Title: {ticket-summary}
  Type: {issue-type}
  Priority: {priority}

📊 PRD QUALITY METRICS
  Initial Quality Score: {score}/100 - {interpretation}
  Validation Review Score: {validation-score}/100
  Validation Status: {✅ PASSED | ⚠️ PASSED WITH WARNINGS | ❌ FAILED}
  Complexity: {points} story points ({size})
  Risk Level: {risk-score} - {risk-level}

📁 DELIVERABLES
  ✅ PRD File: PRD-{TicketKey}-Plan.md
  ✅ Feature Branch: {branch-name}
  ✅ Jira Attachment: Uploaded
  ✅ Jira Comment: Added
  ✅ PRD Validated: {validation-summary}

🔗 LINKS
  Branch: {FEATURE_BRANCH_URL}
  Jira: https://jira.trimble.tools/browse/{JIRA-KEY}

📐 TECHNICAL SUMMARY
  Affected Domains: {domains}
  New Libraries: {count}
  Components: {count}
  State Management: {strategy}

⚠️  ATTENTION ITEMS
  {If quality < 75 or risk > Medium}
  - Requires architectural review before implementation
  - {Specific concerns}

═══════════════════════════════════════════════════════════════

🚀 NEXT STEPS

1. REVIEW
   - Open the PRD in branch: {branch-name}
   - Validate technical approach and architecture
   - Check acceptance criteria completeness

2. REFINE
   - Discuss in grooming/planning session
   - Adjust story point estimate if needed
   - Address any architectural concerns

3. APPROVE
   - Get technical lead sign-off
   - Ensure security review if needed
   - Confirm test strategy with QA

4. IMPLEMENT
   - Assign to developer
   - Create implementation branch from: {branch-name}
   - Follow PRD implementation plan step-by-step

5. TRACK
   - Link PRs back to {JIRA-KEY}
   - Update ticket status as work progresses
   - Check off acceptance criteria as completed

═══════════════════════════════════════════════════════════════

💡 TIPS

- Use '/review' command on PRD file for additional validation
- Run 'npx nx graph' to visualize proposed library structure
- Check '.github/instructions/nx.instructions.md' for layering rules
- Reference '.github/copilot-instructions.md' for Angular 20+ patterns

═══════════════════════════════════════════════════════════════
```

### Troubleshooting Common Issues

#### Issue: PRD Quality Score < 60

**Problem**: Generated PRD lacks sufficient detail or technical accuracy.

**Actions**:
1. Review the Jira ticket - ensure sufficient details in description
2. Re-run with additional context: `/create-prd {JIRA-KEY} --verbose`
3. Manually enhance PRD sections that are vague or incomplete
4. Consider splitting into multiple smaller tickets

#### Issue: High Risk Score (36+)

**Problem**: Proposed changes carry significant architectural risk.

**Actions**:
1. **Mandatory**: Schedule architectural review meeting
2. Present PRD to tech leads and architects
3. Consider proof-of-concept (POC) spike first
4. May need to break into phased approach
5. Document architectural decision records (ADRs)

#### Issue: Complexity > 13 Story Points

**Problem**: Feature is too large for single sprint.

**Actions**:
1. Decompose into smaller features (MVPs)
2. Create multiple Jira tickets with dependencies
3. Implement in phases with feature flags
4. Generate separate PRDs for each phase

#### Issue: Jira Update Failed

**Problem**: Unable to attach PRD or add comment to ticket.

**Actions**:
1. Verify Jira credentials and permissions
2. Check network connectivity to Jira
3. Manually attach PRD from local file: `PRD-{TicketKey}-Plan.md`
4. Copy comment template from terminal output
5. Retry with: `/attach-prd {JIRA-KEY}`

#### Issue: Git Push Failed

**Problem**: Branch committed locally but not pushed to remote.

**Actions**:
1. Check network connectivity to Bitbucket
2. Verify write permissions to MP/mepworkspace
3. Manually push: `git push -u origin {branch-name}`
4. If still fails, contact DevOps for repository access

#### Issue: Dependency Graph Violations Detected

**Problem**: Proposed library structure violates Nx layering rules.

**Actions**:
1. Review `.github/instructions/nx.instructions.md` for rules
2. Adjust library dependencies in PRD
3. Move shared logic to appropriate lib types (api, util)
4. Consult with architect for cross-domain concerns

#### Issue: PRD Validation Failed (Score < 60 or Critical Issues)

**Problem**: Automated validation detected critical quality issues in the generated PRD.

**Root Causes**:
- Insufficient detail in Jira ticket description
- Ambiguous or conflicting requirements
- Complex feature requiring upfront architectural design
- Missing context during codebase analysis

**Actions**:
1. **Review Validation Report**: Check detailed findings in chat history
2. **Address Critical Issues**:
   - Missing sections → Add required content to PRD
   - Architectural violations → Redesign library structure
   - Unclear implementation → Add specific steps and examples
   - Security gaps → Add security requirements and patterns
3. **Improve Source Material**:
   - Enhance Jira ticket with detailed acceptance criteria
   - Add technical constraints and requirements
   - Include mockups, diagrams, or references
4. **Re-generate**: After improving Jira ticket: `/create-prd {JIRA-KEY}`
5. **Manual Fix**: Edit PRD-{TicketKey}-Plan.md in branch, then re-validate: `/review PRD-{TicketKey}-Plan.md`
6. **Escalate**: If validation still fails, schedule architectural design session

**When to Split Ticket**:
If validation reveals the feature is too complex (multiple concerns, cross-domain dependencies, high risk):
- Break into smaller, focused tickets
- Create a parent Epic to track overall feature
- Generate separate PRDs for each sub-ticket

#### Issue: Validation Iteration Limit Reached

**Problem**: PRD improved through 2 iterations but still doesn't meet quality threshold.

**Interpretation**: The issue is likely structural, not just lacking detail.

**Actions**:
1. **Schedule Grooming Session**: Discuss requirements with team and product owner
2. **Architectural Review**: Present to tech leads for design guidance
3. **Create Spike Ticket**: Research and prototype solution before full PRD
4. **Accept with Warnings**: Document known gaps and proceed cautiously with team agreement

**Decision Framework**:
- Score 50-59: Likely salvageable with targeted manual edits
- Score 40-49: Requires significant rework or ticket split
- Score < 40: Ticket needs clarification; defer PRD generation

═══════════════════════════════════════════════════════════════

### Post-Generation Commands

After PRD generation, these commands are available:

| Command | Purpose |
|---------|---------|
| `/review PRD-{TicketKey}-Plan.md` | Validate PRD with Angular Reviewer |
| `/refactor PRD-{TicketKey}-Plan.md` | Get suggestions for improvement |
| `/attach-prd {JIRA-KEY}` | Retry Jira attachment if it failed |
| `/review branch` | Review all changes in feature branch |
| `npx nx graph --focus {new-lib}` | Visualize proposed library in dep graph |

═══════════════════════════════════════════════════════════════
