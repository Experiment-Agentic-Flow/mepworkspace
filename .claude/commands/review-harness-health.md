---
description: >
  Analyze accumulated spec quality signals in docs/specs/METRICS.md to compute the
  keep rate, identify top rejection patterns by reason code and section, and propose
  concrete improvements to the harness guides (agents, skills, templates).
  Run after every 5+ specs or when repeated rejections are noticed.
allowed-tools: Read Bash(find docs/specs *) Bash(grep * docs/specs/*)
disallowed-tools: Bash(npx *) Bash(npm *) Bash(git commit *) Bash(git push *)
effort: medium
disable-model-invocation: true
---

# Review Harness Health

## Workflow

1. **Read METRICS.md**: Load `docs/specs/METRICS.md`. If it does not exist or has
   fewer than 3 data rows, report "Insufficient data for harness health analysis"
   and stop.

   **Legacy row handling**: Rows without a `WorkflowId` column have `WorkflowId: legacy`.
   Count them in keep-rate calculations but exclude from workflow-run audit cross-correlation.

2. **Compute Keep Rate**:

   ```markdown
   keepRate = accepted / (accepted + rejected) × 100
   ```

   Display overall keep rate and trend (improving/declining/stable) based on last
   10 entries vs all-time.

3. **Audit Log Cross-Correlation** (optional — run when `docs/specs/*/audit.log`
   files are present): For each rejected spec with a `workflowId`, read
   `docs/specs/{KEY}/audit.log` and locate the agent decision immediately preceding
   the rejected spec. Surface causal hypotheses.

4. **Categorize Rejection Patterns**: Group by reason code, compute frequency.
   Where `--section` data is available, break down by section within each reason code.

   | Reason Code           | Count | % of Rejections | Top Section | Guide to Inspect                                                                       |
   | --------------------- | ----- | --------------- | ----------- | -------------------------------------------------------------------------------------- |
   | `wrong-requirements`  | N     | X%              | §{N} or —   | `.github/agents/jira-analyst.agent.md`                                                 |
   | `wrong-architecture`  | N     | X%              | §{N} or —   | `.github/agents/tech-researcher-story.agent.md`, `.github/skills/nx-patterns/SKILL.md` |
   | `wrong-api-contracts` | N     | X%              | §{N} or —   | `.github/skills/specs-backend-validation-gate/SKILL.md`                                |
   | `missing-edge-cases`  | N     | X%              | §{N} or —   | `.github/skills/specs-generation-story/SKILL.md`                                       |
   | `other`               | N     | X%              | §{N} or —   | Review comments for patterns                                                           |

5. **Propose Improvement**: For the top 1–2 failure modes, read the corresponding
   guide file and suggest a concrete change:
   - `wrong-requirements` → additions to Jira Analyst extraction rules
   - `wrong-architecture` → Tech Researcher codebase scanning scope or Nx pattern rules
   - `wrong-api-contracts` → backend validation gate thresholds or Swagger discovery fallbacks
   - `missing-edge-cases` → Specs Writer section templates (edge-case checklist, AC coverage)
   - `other` → cluster comments; propose a new reason code if a pattern emerges

6. **Output Report**:

```markdown
## Harness Health Report

**Period**: {earliest date} → {latest date}
**Total Specs**: {count}
**Keep Rate**: {keepRate}% ({trend})

### Quality Threshold

{✅ Healthy (≥80%) | ⚠️ Attention needed (60–79%) | ❌ Harness underperforming (<60%)}

### Rejection Breakdown

| Reason | Count | %   | Target Guide |
| ------ | ----- | --- | ------------ |

### Recommended Harness Improvements

1. **{Top failure mode}**: {Concrete suggestion with file path and proposed change}
2. **{Second failure mode}** (if applicable): {Suggestion}

### Steering Loop Actions

- [ ] Apply improvement to {file}
- [ ] Re-run `/create-specs` on a recent rejected ticket to validate
- [ ] Track if keep-rate improves over next 5 specs
```

## Thresholds

| Keep Rate | Status             | Action                                           |
| --------- | ------------------ | ------------------------------------------------ |
| ≥ 80%     | ✅ Healthy         | No immediate action needed                       |
| 60–79%    | ⚠️ Attention       | Inspect top rejection reason                     |
| < 60%     | ❌ Underperforming | Prioritize harness improvement before more specs |
