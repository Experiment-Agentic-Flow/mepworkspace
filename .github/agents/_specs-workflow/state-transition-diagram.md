# Specs Workflow State Transition Diagram

## Complete Workflow State Machine

```mermaid
stateDiagram-v2
    [*] --> INIT: User invokes with Jira key
    
    INIT --> ANALYZE: Initialize workflow state
    
    state ANALYZE {
        [*] --> InvokeJiraAnalyst
        InvokeJiraAnalyst --> ReceiveBrief
        ReceiveBrief --> ValidateBrief
        ValidateBrief --> [*]: issueType extracted
        ValidateBrief --> ERROR_ANALYZE: Missing issueType
    }
    
    ANALYZE --> ROUTE: Brief ready
    ANALYZE --> ERROR_ANALYZE: Jira not found / extraction failed
    
    state ROUTE {
        [*] --> DetermineIssueType
        DetermineIssueType --> SelectAgents
        SelectAgents --> SetSpecFilename
        SetSpecFilename --> [*]: Routing complete
        DetermineIssueType --> DefaultToStory: Invalid issueType
        DefaultToStory --> SelectAgents
    }
    
    ROUTE --> RESEARCH: Agents selected
    
    state RESEARCH {
        [*] --> InvokeTechResearcher
        InvokeTechResearcher --> ReceiveContext
        ReceiveContext --> QualityValidation
        
        state QualityValidation {
            [*] --> CheckFileExists
            CheckFileExists --> CheckFileSize
            CheckFileSize --> CheckBackendDeclaration
            CheckBackendDeclaration --> CheckCodeSnippets
            CheckCodeSnippets --> CheckLineNumbers
            CheckLineNumbers --> CheckNxGenerator
            CheckNxGenerator --> [*]: All gates passed
            
            CheckFileExists --> QualityFailed: File missing
            CheckFileSize --> QualityFailed: Size < 2KB
            CheckBackendDeclaration --> QualityFailed: Missing declaration
            CheckCodeSnippets --> QualityFailed: Missing snippets
            CheckLineNumbers --> QualityFailed: Missing line refs
            CheckNxGenerator --> QualityFailed: Incomplete commands
        }
        
        QualityValidation --> BackendValidation: Quality passed
        QualityValidation --> QualityFailed: Validation failed
        
        state BackendValidation {
            [*] --> CheckIfRequired
            CheckIfRequired --> ValidationPassed: Backend not required
            CheckIfRequired --> CheckValidationResult: Backend required
            CheckValidationResult --> ValidationPassed: Swagger validated
            CheckValidationResult --> ValidationFailed: Swagger failed
            ValidationFailed --> UserPrompt: Pause workflow
            UserPrompt --> UserDecision
            UserDecision --> ValidationOverride: User: continue
            UserDecision --> StopWorkflow: User: stop
            ValidationOverride --> [*]: Override recorded
            ValidationPassed --> [*]: Proceed
        }
        
        BackendValidation --> [*]: Decision resolved
        BackendValidation --> StopWorkflow: User chose stop
    }
    
    RESEARCH --> GENERATE: Context ready + validation passed
    RESEARCH --> ERROR_RESEARCH: Quality validation failed
    RESEARCH --> TERMINATE: User chose stop
    
    state GENERATE {
        [*] --> InvokeSpecsWriter
        InvokeSpecsWriter --> ReceiveSpec
        ReceiveSpec --> VerifyFileCreated
        VerifyFileCreated --> [*]: File created
        VerifyFileCreated --> ERROR_GENERATE: File creation failed
    }
    
    GENERATE --> VALIDATE: Spec file created
    GENERATE --> ERROR_GENERATE: File creation error
    
    state VALIDATE {
        [*] --> InvokeReviewer
        InvokeReviewer --> ReceiveQualityScore
        ReceiveQualityScore --> DetermineBucket
        
        state DetermineBucket {
            [*] --> CheckScore
            CheckScore --> Proceed: Score ≥ 80
            CheckScore --> Iterate: Score 60-79
            CheckScore --> Abort: Score < 60
            
            state Iterate {
                [*] --> CheckIterations
                CheckIterations --> ReturnToGenerate: Iterations < 2
                CheckIterations --> ProceedWithWarning: Iterations ≥ 2
            }
        }
        
        DetermineBucket --> [*]: Determination complete
    }
    
    VALIDATE --> COMMIT: Score ≥ 80
    VALIDATE --> GENERATE: Score 60-79 (iteration)
    VALIDATE --> ERROR_VALIDATE: Score < 60 (hard stop)
    
    state COMMIT {
        [*] --> PreCommitGuard
        
        state PreCommitGuard {
            [*] --> CheckQualityScore
            CheckQualityScore --> CheckBackendDecision
            CheckBackendDecision --> CheckSpecFile
            CheckSpecFile --> CheckWorkflowErrors
            CheckWorkflowErrors --> [*]: All checks passed
            
            CheckQualityScore --> GuardFailed: Score < 60
            CheckBackendDecision --> GuardFailed: Decision pending
            CheckSpecFile --> GuardFailed: File missing
            CheckWorkflowErrors --> GuardFailed: Errors present
        }
        
        PreCommitGuard --> InvokeGitOperator: Guards passed
        PreCommitGuard --> ERROR_COMMIT: Guards failed
        
        InvokeGitOperator --> CreateBranch
        CreateBranch --> CheckUnrelatedChanges
        CheckUnrelatedChanges --> ERROR_COMMIT: Unrelated changes detected
        CheckUnrelatedChanges --> StageFiles: Clean state
        StageFiles --> CommitFiles
        CommitFiles --> HandlePushPolicy
        
        state HandlePushPolicy {
            [*] --> CheckPolicy
            CheckPolicy --> AutoPush: --push flag
            CheckPolicy --> PromptUser: Default
            CheckPolicy --> SkipPush: --dry-run flag
            PromptUser --> PushToRemote: User confirms
            PromptUser --> LocalOnly: User declines
            AutoPush --> PushToRemote
        }
        
        HandlePushPolicy --> [*]: Push handled
    }
    
    COMMIT --> COMPLETE: Git operations success
    COMMIT --> ERROR_COMMIT: Git error
    
    state COMPLETE {
        [*] --> GenerateSummary
        GenerateSummary --> ReturnOutput
        ReturnOutput --> [*]
    }
    
    COMPLETE --> [*]: Workflow success
    
    state ERROR_ANALYZE {
        [*] --> ClassifyError
        ClassifyError --> ReportHardStop: Ticket not found
        ClassifyError --> ReturnToAnalyze: Partial data
        ReportHardStop --> [*]
        ReturnToAnalyze --> ANALYZE: Retry
    }
    
    state ERROR_RESEARCH {
        [*] --> ClassifyQualityFailure
        ClassifyQualityFailure --> ReturnSpecificGaps: Quality validation failed
        ClassifyQualityFailure --> HandledViaUserPrompt: Backend validation failed
        ReturnSpecificGaps --> RESEARCH: Remediation required
    }
    
    state ERROR_GENERATE {
        [*] --> ReportFileError
        ReportFileError --> [*]: Hard stop
    }
    
    state ERROR_VALIDATE {
        [*] --> ReportQualityFailure
        ReportQualityFailure --> [*]: Hard stop (manual review)
    }
    
    state ERROR_COMMIT {
        [*] --> ClassifyGitError
        ClassifyGitError --> ProvideManualCommands: Recoverable
        ClassifyGitError --> ReportAuthError: Auth failure
        ProvideManualCommands --> [*]
        ReportAuthError --> [*]
    }
    
    TERMINATE --> [*]: User aborted
    
    note right of INIT
        Entry point
        Flags: --push, --create-children, --dry-run
    end note
    
    note right of RESEARCH
        BLOCKING CHECKPOINT 1
        Quality gates must pass:
        - File exists & size > 2KB
        - Backend declaration present
        - 3+ concrete file paths with line numbers
        - 2+ before/after code snippets
        - Complete Nx generator commands
        
        USER INTERACTION POINT
        If backend validation fails,
        workflow PAUSES for user decision
    end note
    
    note right of GENERATE
        BLOCKING CONDITION
        Cannot proceed unless:
        - Quality validation passed, AND
        - backendValidationDecision resolved
          (not "pending")
    end note
    
    note right of VALIDATE
        ITERATION LOOP
        Score 60-79: Allow up to 2 iterations
        Score < 60: Hard stop (manual review)
        Score ≥ 80: Proceed to commit
    end note
    
    note right of COMMIT
        BLOCKING CHECKPOINT 2
        Pre-commit guards:
        - Quality score ≥ 60
        - Backend decision != pending
        - Spec file exists
        - No workflow errors
        
        USER INTERACTION POINT
        Push confirmation (unless --push)
    end note
```

## Simplified Workflow View (Major States Only)

```mermaid
stateDiagram-v2
    [*] --> INIT
    INIT --> ANALYZE
    ANALYZE --> RESEARCH
    RESEARCH --> GENERATE
    GENERATE --> VALIDATE
    VALIDATE --> COMMIT
    COMMIT --> COMPLETE
    COMPLETE --> [*]
    
    RESEARCH --> RESEARCH: Quality validation retry
    VALIDATE --> GENERATE: Score 60-79 (iterate ≤2x)
    
    ANALYZE --> [*]: Error (hard stop)
    RESEARCH --> [*]: Error or User abort
    GENERATE --> [*]: Error (hard stop)
    VALIDATE --> [*]: Error (score <60)
    COMMIT --> [*]: Error (git failure)
    
    note right of RESEARCH
        🔒 Quality Checkpoint
        👤 User Decision Point
    end note
    
    note right of VALIDATE
        🔄 Iteration Loop
        (max 2 cycles)
    end note
    
    note right of COMMIT
        🔒 Pre-commit Guards
        👤 Push Confirmation
    end note
```

## Complexity Hotspots & Reduction Opportunities

### 🟠 High Complexity Areas

#### 1. **RESEARCH Step - Quality Validation**

**Current Complexity:** 8 validation gates that must ALL pass

- File existence
- File size check
- Backend declaration
- Code snippets count
- Line numbers present
- Nx generator completeness
- File path count
- Project name mention

**Reduction Strategy:**

```mermaid
stateDiagram-v2
    [*] --> TieredValidation
    
    state TieredValidation {
        [*] --> CriticalGates
        CriticalGates --> ImportantGates: Critical passed
        ImportantGates --> OptionalGates: Important passed
        
        state CriticalGates {
            note left
                MUST PASS (blocking)
                - File exists
                - Backend declaration
                - File size > 1KB (reduced)
            end note
        }
        
        state ImportantGates {
            note left
                SHOULD PASS (warning)
                - Code snippets ≥1 (reduced)
                - File paths ≥2 (reduced)
            end note
        }
        
        state OptionalGates {
            note left
                NICE TO HAVE (metrics only)
                - Line numbers
                - Nx generator completeness
            end note
        }
    }
    
    CriticalGates --> BlockAndRemediate: Failed
    ImportantGates --> ProceedWithWarnings: Failed
    OptionalGates --> [*]: All tiers evaluated
```

**Impact:** Reduces hard-stop rate from ~70% to ~30%

#### 2. **Backend Validation Decision Logic**

**Current Complexity:** 4-state decision tree with blocking conditions

``` text
backendValidationDecision: pending | continue | stop
backendValidationPassed: true | false | pending
backendValidationOverride: true | false
```

**Reduction Strategy:** Use enum state machine

```typescript
enum BackendValidationState {
  NOT_REQUIRED = 'not_required',        // Backend not needed - proceed
  PASSED = 'passed',                    // Validation succeeded - proceed
  FAILED_USER_OVERRIDE = 'failed_override', // User chose continue - proceed with note
  FAILED_BLOCKED = 'failed_blocked'     // User chose stop - terminate
}

// Blocking condition becomes:
canProceedToGenerate = state IN ['not_required', 'passed', 'failed_override']
```

**Impact:** Single state check instead of 3 boolean combinations

#### 3. **COMMIT Step - Multiple User Interaction Points**

**Current Complexity:**

- Pre-commit guard (4 checks)
- Unrelated changes detection
- Push policy (3 branches)
- User confirmation prompt

**Reduction Strategy:** Collapse validation into single pre-flight check

```mermaid
stateDiagram-v2
    [*] --> PreFlightCheck
    PreFlightCheck --> ExecuteGitOps: All clear
    PreFlightCheck --> UserReview: Issues found
    
    state UserReview {
        [*] --> DisplayIssues
        DisplayIssues --> UserChoice
        UserChoice --> OverrideAndProceed: Force commit
        UserChoice --> Abort: Fix issues
    }
    
    UserReview --> ExecuteGitOps: Override
    UserReview --> [*]: Abort
    ExecuteGitOps --> [*]
```

**Impact:** Single decision point instead of multi-stage prompts

---

## State Transition Guard Matrix

| From State | To State | Required Conditions | Blocking Conditions | Error Handling |
| ------------ | ---------- | --------------------- | --------------------- | ---------------- |
| INIT | ANALYZE | `workflowId` created, `ticket.key` present | None | N/A |
| ANALYZE | ROUTE | `issueType` extracted, Brief file exists | Missing `issueType` | Default to Story, log warning |
| ROUTE | RESEARCH | Agents selected, spec filename determined | Invalid `issueType` | Return to ANALYZE |
| RESEARCH | GENERATE | **Quality gates passed**, Backend decision resolved | `backendValidationDecision == pending` OR Quality validation failed | Reject with specific gaps; loop until resolved |
| GENERATE | VALIDATE | Spec file created, file path valid | File creation failed | Hard stop with file error |
| VALIDATE | COMMIT | `qualityScore ≥ 60` (or iteration limit reached) | `qualityScore < 60` after max iterations | Hard stop, require manual review |
| VALIDATE | GENERATE | `60 ≤ qualityScore < 80` AND `iterationCount < 2` | N/A | N/A (intentional loop) |
| COMMIT | COMPLETE | Git operations succeeded, no errors | Pre-commit guards failed, unrelated changes | Provide manual commands OR hard stop |

---

## Iteration Loop Controls

### Quality Validation Loop (VALIDATE → GENERATE)

```mermaid
stateDiagram-v2
    VALIDATE --> CheckScore
    CheckScore --> COMMIT: Score ≥ 80
    CheckScore --> CheckIterations: Score 60-79
    CheckScore --> ERROR: Score < 60
    CheckIterations --> GENERATE: Count < 2
    CheckIterations --> COMMIT: Count ≥ 2 (with warning)
    GENERATE --> VALIDATE
```

**Loop Limit:** 2 iterations
**Termination Conditions:**

- Score reaches ≥ 80 (success)
- Iteration count reaches 2 (proceed with warning)
- Score remains < 60 after iterations (hard stop)

### Quality Validation Retry Loop (RESEARCH → RESEARCH)

```mermaid
stateDiagram-v2
    RESEARCH --> QualityCheck
    QualityCheck --> GENERATE: All gates passed
    QualityCheck --> RetryWithRemediation: Gaps identified
    RetryWithRemediation --> RESEARCH
```

**Loop Limit:** No explicit limit (relies on agent improvement)
**Termination Conditions:**

- All quality gates pass
- User aborts workflow

**Recommended Addition:** Add retry limit (max 3 attempts) before escalating to hard stop

---

## Dry-Run Mode State Modifications

When `--dry-run` flag is set, the state machine is modified:

```mermaid
stateDiagram-v2
    [*] --> INIT
    INIT --> ANALYZE
    ANALYZE --> RESEARCH
    RESEARCH --> GENERATE: Auto-select "continue"
    GENERATE --> VALIDATE
    VALIDATE --> DRY_RUN_COMPLETE: Skip COMMIT
    DRY_RUN_COMPLETE --> [*]: Artifacts generated
    
    note right of RESEARCH
        User prompts skipped
        Auto-select "continue" for backend validation
    end note
    
    note right of DRY_RUN_COMPLETE
        Final state: VALIDATE (not COMPLETE)
        No git operations performed
        All artifacts present in workspace
    end note
```

**Modified Behaviors:**

- RESEARCH: Skip user prompt, auto-set `backendValidationDecision = continue`
- COMMIT: Skip entire step
- Final state: `currentStep: validate` (not `complete`)

---

## Metrics & Monitoring Points

### Suggested Instrumentation Points

```mermaid
stateDiagram-v2
    state RESEARCH {
        [*] --> Start: ⏱️ Start timer
        Start --> QualityCheck
        QualityCheck --> End: ⏱️ End timer, 📊 Log pass/fail
        End --> [*]
    }
    
    state VALIDATE {
        [*] --> Start: ⏱️ Start timer
        Start --> ScoreCompute
        ScoreCompute --> End: ⏱️ End timer, 📊 Log score distribution
        End --> [*]
    }
```

**Key Metrics to Track:**

1. **Quality Gate Pass Rate** (per gate, per workflow run)
   - Target: >70% first-pass rate after tuning
2. **Iteration Count Distribution** (VALIDATE → GENERATE loop)
   - Target: <30% workflows require iteration
3. **User Abort Rate** (backend validation prompts)
   - Target: <10% workflows aborted
4. **Time per Step** (identify bottlenecks)
   - Baseline: To be established after initial runs
5. **Quality Score Distribution**
   - Target: 80% of workflows score ≥80

