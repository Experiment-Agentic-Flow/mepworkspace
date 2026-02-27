---
name: Subagent Invocation Guide
description: Guide for invoking subagents with standardized patterns
---

# Subagent Invocation Guide

## Function Signature

```typescript
runSubagent({
  description: string;  // Brief label for tracking/logging (3-5 words)
  prompt: string;       // Detailed instructions for the subagent
}): Promise<string>     // Returns agent output as string
```

## Invocation Pattern

```typescript
const result = await runSubagent({
  description: "Descriptive task name",
  prompt: `Clear, detailed instructions...
           Include context needed by subagent.
           Specify expected output format.
           Include any constraints or rules.`
});
```

## Best Practices

### 1. Prompt Clarity

✅ **Include**:

- Clear problem statement
- Specific context (ticket details, affected files)
- Expected output format (sections, structure, examples)
- Success criteria (what counts as complete)
- Constraints or limitations

❌ **Avoid**:

- Vague instructions ("analyze the code")
- Unstated assumptions about subagent knowledge
- Mixing multiple unrelated tasks in one invocation

### 2. Error Handling

Always wrap invocation in error handling:

```typescript
let result: string;
try {
  result = await runSubagent({
    description: "Task description",
    prompt: "Instructions..."
  });
} catch (error) {
  // Document the specific error
  // Provide fallback plan or manual steps
  // Flag for user action if needed
}
```

### 3. Output Integration

**Specify where output goes**:

```typescript
const planOutput = await runSubagent({
  description: "Implementation Plan Generation",
  prompt: `Generate implementation plan...
           
Output will be embedded verbatim in Technical Context 
under section "Plan Agent Output".

Format as:
- Numbered list of ordered steps
- Include exact file paths
- Include nx generator commands
- Estimate effort for each step`
});

// Embed result
const technicalContext = `
...other sections...

## Plan Agent Output

\`\`\`text
${planOutput}
\`\`\`
`;
```

### 4. Common Invocations

#### Backend Service Discovery

```typescript
const backendServices = await runSubagent({
  description: "Backend Service Discovery",
  prompt: `Discover backend services for: ${featureDescription}.
           Affected libraries: ${affectedLibs.join(", ")}.
           Return: "Backend Service Dependencies" section with real Swagger data.`
});
```

#### Implementation Planning

```typescript
const implementationPlan = await runSubagent({
  description: "Implementation Plan",
  prompt: `Requirement Brief: ${requirementBrief}
           Analyze monorepo and output: ordered actionable steps, 
           exact file paths, nx generator commands, estimated effort, risk notes.`
});
```

#### Code Review

```typescript
const reviewResult = await runSubagent({
  description: "Architecture Review",
  prompt: `Review changes in PR #${prNumber}.
           Check for: Nx layering violations, Angular anti-patterns, security issues.
           Output: structured review with findings and risk score.`
});
```

## Error Recovery

### Scenario 1: Network Failure

```typescript
try {
  result = await runSubagent({...});
} catch (error) {
  if (error.message.includes("timeout")) {
    console.log("Backend service discovery timed out");
    console.log("Mitigation: Using manual API documentation");
    // Include fallback documentation
  }
}
```

### Scenario 2: Partial Results

```typescript
const result = await runSubagent({...});
if (result.includes("⚠️") || result.includes("Limitation")) {
  // Subagent returned partial/degraded results
  // Integrate what we have + document gaps
}
```

### Scenario 3: Agent Unavailable

```typescript
try {
  result = await runSubagent({...});
} catch (error) {
  if (error.message.includes("not found")) {
    // Fallback to manual process
    // Document in Open Questions
  }
}
```

## Output Validation

After receiving result from subagent:

```typescript
// 1. Check result is not empty
if (!result || result.trim().length === 0) {
  throw new Error("Subagent returned empty result");
}

// 2. Check for expected content markers
if (featureNeedsBackendServices && !result.includes("Backend Service Dependencies")) {
  throw new Error("Backend services section missing");
}

// 3. Check for error indicators
if (result.includes("Error:") || result.includes("Cannot proceed")) {
  // Result contains error documentation
  // Integrate error and proceed with fallback
}

// 4. Integrate result
return {
  ...otherContent,
  subagentOutput: result
};
```

## Timeout & Resource Limits

- **Default timeout**: 30 minutes (per agent documentation)
- **Large workspaces**: May require extended timeout
- **Complex analyses**: Break into smaller invocations if timeout occurs

## Logging & Debugging

Include in output when tracking subagent calls:

```markdown
### Subagent: Backend Service Discovery
- **Invocation Time**: 2024-01-13T14:30:45Z
- **Duration**: 45 seconds
- **Result Status**: Success
- **Services Found**: 3 (EstimateService, ProjectService, FileService)
```

## References

- Create Specs Prompt: `.github/prompts/create-specs.prompt.md`
- Backend Service Discovery: See `.github/agents/backend-service-discovery.agent.md` Integration section for variant-specific customizations
- Validation Gate Template (backend-specific): `.github/agents/_specs-workflow/validation-gate.md`
- Validation Gates (centralized): `.github/skills/specs-validation/SKILL.md`
