---
agent: 'agent'
tools: ['read/readFile', 'search/fileSearch', 'search/textSearch']
description: 'Analyze spec quality metrics to identify underperforming harness guides and propose steering loop improvements'
---

# Review Harness Health

Analyze the accumulated spec quality signals (accept/reject metrics) and propose targeted improvements to the workflow's feedforward guides (skills, agents, templates).

## Command Usage

```
/review-harness-health
```

## Workflow

1. **Read METRICS.md**: Load `docs/specs/METRICS.md`. If it does not exist or has fewer than 3 data rows, report "Insufficient data for harness health analysis" and stop.

   **Legacy row handling**: Rows without a `WorkflowId` column (written before D was implemented) have `WorkflowId: legacy`. These rows can be aggregated by issue key but cannot be correlated by workflow run. Count them in keep-rate calculations but exclude them from `workflowId`-based audit cross-correlation.

2. **Compute Keep Rate**:

   ```
   keepRate = accepted / (accepted + rejected) × 100
   ```

   Display the overall keep rate and trend (improving/declining/stable) based on the last 10 entries vs all-time.

3. **Audit Log Cross-Correlation** (optional — run when `docs/specs/*/audit.log` files are present):
   For each rejected spec in the METRICS data that has a `workflowId`, read `docs/specs/{KEY}/audit.log` and locate the entries matching that `workflowId`. Identify the agent decision that immediately preceded the generation of the rejected spec (e.g., Backend Discovery skipped, blocking assumptions found, classification=minimal on a cross-domain ticket). Surface these as causal hypotheses for the rejection.

   Example pattern: "Backend Discovery was skipped in 4/7 workflows with `wrong-api-contracts` rejections — the skip decision appears in their audit.log entries."

4. **Categorize Rejection Patterns**: Group rejections by reason code and compute frequency. Where `--section` data is available, break down by section within each reason code to identify the exact spec section driving the most rework:

   | Reason Code           | Count | % of Rejections | Top Section | Harness Guide to Inspect                                                                 |
   | --------------------- | ----- | --------------- | ----------- | ---------------------------------------------------------------------------------------- |
   | `wrong-requirements`  | N     | X%              | §{N} or —   | `.github/agents/jira-analyst.agent.md`                                                   |
   | `wrong-architecture`  | N     | X%              | §{N} or —   | `.github/agents/tech-researcher-story.agent.md`, `.github/skills/nx-patterns/SKILL.md`   |
   | `wrong-api-contracts` | N     | X%              | §{N} or —   | `.github/skills/specs-backend-validation-gate/SKILL.md`, Backend Service Discovery agent |
   | `missing-edge-cases`  | N     | X%              | §{N} or —   | `.github/skills/specs-generation-story/SKILL.md` (Testing Strategy section template)     |
   | `other`               | N     | X%              | §{N} or —   | Review comments for patterns                                                             |

5. **Identify Top Failure Mode**: The reason code with the highest frequency is the primary harness improvement target.

6. **Propose Improvement**: For the top 1–2 failure modes, read the corresponding harness guide file and suggest a concrete change:
   - For `wrong-requirements`: Suggest additions to the Jira Analyst's extraction rules or field coverage
   - For `wrong-architecture`: Suggest additions to Tech Researcher's codebase scanning scope or Nx pattern rules
   - For `wrong-api-contracts`: Suggest improvements to backend validation gate thresholds or Swagger discovery fallbacks
   - For `missing-edge-cases`: Suggest additions to the Specs Writer's section templates (e.g., edge-case checklist, AC coverage rules)
   - For `other`: Cluster the comments and propose a new reason code if a pattern emerges

7. **Output Report**:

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
| ...    | ...   | ... | ...          |

### Recommended Harness Improvements

1. **{Top failure mode}**: {Concrete suggestion with file path and proposed change}
2. **{Second failure mode}** (if applicable): {Suggestion}

### Steering Loop Actions

- [ ] Apply improvement to {file}
- [ ] Re-run `/create-specs` on a recent rejected ticket to validate
- [ ] Track if keep-rate improves over next 5 specs
```

## Thresholds

| Keep Rate | Health Status   | Action                                                      |
| --------- | --------------- | ----------------------------------------------------------- |
| ≥ 80%     | Healthy         | No immediate action needed                                  |
| 60–79%    | Attention       | Inspect top rejection reason, consider guide improvement    |
| < 60%     | Underperforming | Prioritize harness improvement before generating more specs |

## When to Run

- After every 5+ specs have been accepted or rejected
- When a pattern of repeated rejections is noticed
- As part of a periodic (weekly/sprint) harness maintenance cycle
