# SPEC-HON-35305-Plan.md

**Specification for**: [Duplicate Estimate with Options] Add checkbox to copy Drawings

**Jira Key**: HON-35305  
**Issue Type**: Story  
**Priority**: High  
**Story Points**: 8  
**Status**: In Progress  
**Assigned To**: Alin Popescu  

**Backend services required**: Yes

---

## 1. Overview

### Problem Statement

Estimators currently must manually delete drawings one-by-one when duplicating an estimate to exclude drawings. This is inefficient and error-prone, especially for estimates with many drawings.

### Solution

Add a **"Copy Drawings"** checkbox to the estimate duplication dialog that allows estimators to:
- Include drawings in the duplicate (with all annotations, audit trail linkages, and metadata)
- Exclude drawings from the duplicate (with proper handling of audit trail items and labour factoring)

### Success Criteria

✅ Estimators can toggle drawing inclusion via a checkbox in the duplicate dialog  
✅ "Copy All" checkbox controls the "Copy Drawings" option  
✅ Drawings and annotations are correctly duplicated when enabled  
✅ Audit trail items remain linked when drawings are copied  
✅ When drawings are excluded, audit trail items become unlinked and drawing references are cleared  
✅ Labour factoring by drawing works correctly in both scenarios  
✅ Styles and layers are always copied regardless of drawing inclusion  

### Complexity & Risk Assessment

- **Complexity**: Medium-High (state management, data consistency, edge cases)
- **Risk Level**: Medium (affects estimate duplication workflow, requires backend coordination)
- **Development Effort**: 8 story points (4 days)

---

## 2. Background & Context

### User Story

> **As an** estimator  
> **I want to** be able to exclude duplicating drawings when I duplicate an estimate  
> **So that** I don't have to manually delete the drawings one by one

### Business Context

- **Project**: MEP Estimation Platform (HCUI)
- **Feature Area**: Estimate Management > Duplication
- **Related Features**: Estimate duplication, drawing management, audit trail, labour factoring
- **Impacted Users**: Estimators using estimate duplication feature
- **Related Tickets**: HON-35306, HON-35308 (cloned variants for other domains)
- **Design Reference**: [Figma Design](https://www.figma.com/design/5fscHHe1mWfXHSV6G52vWz/branch/VZaKbPgNx9ouugl4JuLYTT/Estimation-MEP---Main?m=auto&node-id=3401-13860&t=qHZpBAzArkeTDrqy-1)
- **Investigation Result**: [Google Doc Analysis](https://docs.google.com/document/d/1RsbChQqp_J-NqUQARoHOXIQ9KKRLUBWvCDE_dRUt0v0/edit?tab=t.yqqp8xso8e6q)
- **Specification Sheet**: [Google Sheet](https://docs.google.com/spreadsheets/d/1fJ-XrnX5fC3Ib4mDrdWJiHZs2GD2W3K-iMMr0Csy-xs/edit?usp=sharing)

---

## 3. Requirements

### Functional Requirements

#### F1: Duplicate Dialog Enhancement
- [ ] Add "Copy Drawings" checkbox to the estimate duplication dialog
- [ ] Checkbox should appear below existing duplication options
- [ ] Default behavior: checkbox is checked (maintain backward compatibility with "copy all" semantics)
- [ ] Label: "Include Drawings in Duplicate"

#### F2: "Copy All" Checkbox Behavior
- [ ] Implement a "Copy All" option that controls the "Copy Drawings" checkbox
- [ ] When "Copy All" is checked: all copy options (including drawings) are checked
- [ ] When "Copy All" is unchecked: all copy options (including drawings) are unchecked
- [ ] Visual feedback: dependent checkboxes should be disabled when "Copy All" changes

#### F3: Drawing Duplication Logic (With Drawings Enabled)
- [ ] Retrieve all drawings associated with the source estimate
- [ ] Create new drawing records in the destination estimate with identical metadata
- [ ] Duplicate all annotations on each drawing (preserving coordinates, text, properties)
- [ ] Ensure Audit Trail items are linked to the new annotations (maintain traceability)
- [ ] Preserve drawing name and order

#### F4: Drawing Exclusion Logic (With Drawings Disabled)
- [ ] Do NOT copy physical drawing files
- [ ] Do NOT create drawing records in the destination estimate
- [ ] Identify any Audit Trail items linked to annotations in the original estimate
- [ ] In the new estimate: set these audit trail items to "No Drawing" (unlink from drawings)
- [ ] Preserve the audit trail text and timestamp

#### F5: Labour Factoring Consistency
- [ ] When drawings are copied: labour factoring by drawing works as expected in new estimate
- [ ] When drawings are excluded: labour factoring by drawing is not applicable (no drawings)
- [ ] Final pricing totals remain correct in both scenarios
- [ ] Test coverage: ensure labour factoring calculations match original and new estimates

#### F6: Styles and Layers Preservation
- [ ] Always copy styles (job styles, custom styles) to the new estimate
- [ ] Always copy layers (active layers, layer configuration) to the new estimate
- [ ] This applies regardless of "Copy Drawings" selection

### Non-Functional Requirements

#### Performance
- [ ] Dialog loads in < 500ms
- [ ] Duplication completes in < 5 seconds for estimates with ≤100 drawings
- [ ] UI remains responsive during background copying

#### Security
- [ ] User must have "create estimate" permission
- [ ] User must have "read drawings" permission for source estimate
- [ ] Audit trail append-only: new entries are never modified after creation

#### Accessibility
- [ ] Checkbox has accessible label text
- [ ] Keyboard navigation supported (Tab, Space to toggle)
- [ ] Screen reader announces checkbox state changes

---

## 4. Technical Architecture

### Backend Services Required: Yes

#### 4.1 Backend Service Dependencies

**Service**: Estimate Duplication API  
**Endpoint**: `POST /api/estimates/{estimateId}/copy`  
**Base URL**: `{env}.trimble.tools`

##### Request Payload

```json
{
  "estimateId": "string (UUID)",
  "destinationProjectId": "string (UUID)",
  "estimateName": "string",
  "copyOptions": {
    "copyDrawings": "boolean",
    "copyAssemblies": "boolean",
    "copyAssignments": "boolean",
    "copyAll": "boolean"
  }
}
```

##### Response Payload (Success: 201 Created)

```json
{
  "status": "success",
  "data": {
    "estimateId": "string (new estimate UUID)",
    "name": "string",
    "createdAt": "ISO 8601 timestamp",
    "itemCount": "number",
    "drawingCount": "number",
    "auditTrailCount": "number"
  }
}
```

##### Error Responses

```json
// 400 Bad Request
{
  "status": "error",
  "code": "INVALID_OPTIONS",
  "message": "Invalid copy options provided"
}

// 403 Forbidden
{
  "status": "error",
  "code": "INSUFFICIENT_PERMISSIONS",
  "message": "User does not have permission to create estimates"
}

// 404 Not Found
{
  "status": "error",
  "code": "ESTIMATE_NOT_FOUND",
  "message": "Source estimate not found"
}

// 500 Internal Server Error
{
  "status": "error",
  "code": "COPY_FAILED",
  "message": "Error occurred during estimate duplication"
}
```

##### Authentication

Header: `Authorization: Bearer {access_token}`  
Header: `X-Estimate-API-Version: v1`

---

### 4.2 Affected Nx Projects & Components

| Layer | Project | File Path | Changes |
|-------|---------|-----------|---------|
| Feature | `hcui-estimates-feature` | `libs/hcui/estimates/feature/src/lib/estimate-duplicate-dialog/` | Add checkbox UI, wire state |
| UI | `hcui-estimates-ui` | `libs/hcui/estimates/ui/src/lib/duplicate-dialog.component.ts` | Refactor dialog template, add new control |
| Data Access | `hcui-estimates-data-access` | `libs/hcui/estimates/data-access/src/lib/+state/` | Add NgRx actions, effects, selectors |
| Models | `hcui-estimates-model` | `libs/hcui/estimates/model/src/lib/dto/` | Extend EstimateCopyRequest DTO |
| Drawings | `hcui-drawings-data-access` | `libs/hcui/drawings/data-access/src/lib/services/` | Add drawing duplication service |

---

### 4.3 Component Architecture

#### Duplicate Dialog Component (Feature Layer)

```typescript
// libs/hcui/estimates/feature/src/lib/estimate-duplicate-dialog/estimate-duplicate-dialog.component.ts

import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import * as fromEstimates from '../+state/estimates.selectors';
import * as EstimatesActions from '../+state/estimates.actions';

@Component({
  selector: 'hcui-estimate-duplicate-dialog',
  templateUrl: './estimate-duplicate-dialog.component.html',
  styleUrls: ['./estimate-duplicate-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCheckboxModule,
    MatButtonModule,
  ],
})
export class EstimateDuplicateDialogComponent implements OnInit {
  duplicateForm!: FormGroup;
  isLoading$ = this.store.select(fromEstimates.selectIsLoading);

  constructor(
    private fb: FormBuilder,
    private store: Store,
    public dialogRef: MatDialogRef<EstimateDuplicateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { estimateId: string }
  ) {
    // Subscribe to form changes for "Copy All" logic
    this.setupCopyAllLogic();
  }

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.duplicateForm = this.fb.group({
      estimateName: ['', [Validators.required, Validators.minLength(3)]],
      copyAll: [true],
      copyDrawings: [true],
      copyAssemblies: [true],
      copyAssignments: [true],
    });
  }

  private setupCopyAllLogic(): void {
    this.duplicateForm.get('copyAll')?.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((copyAll: boolean) => {
        const options = ['copyDrawings', 'copyAssemblies', 'copyAssignments'];
        options.forEach((option) => {
          const control = this.duplicateForm.get(option);
          if (copyAll) {
            control?.setValue(true);
            control?.disable();
          } else {
            control?.enable();
          }
        });
      });
  }

  onSubmit(): void {
    if (this.duplicateForm.valid) {
      const payload = {
        estimateId: this.data.estimateId,
        estimateName: this.duplicateForm.get('estimateName')?.value,
        copyOptions: {
          copyDrawings: this.duplicateForm.get('copyDrawings')?.value || false,
          copyAssemblies: this.duplicateForm.get('copyAssemblies')?.value || false,
          copyAssignments: this.duplicateForm.get('copyAssignments')?.value || false,
          copyAll: this.duplicateForm.get('copyAll')?.value || false,
        },
      };

      this.store.dispatch(EstimatesActions.duplicateEstimate({ payload }));
      this.dialogRef.close(payload);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
```

#### Dialog Template

```html
<!-- libs/hcui/estimates/feature/src/lib/estimate-duplicate-dialog/estimate-duplicate-dialog.component.html -->

<h2 mat-dialog-title>Duplicate Estimate</h2>

<mat-dialog-content>
  <form [formGroup]="duplicateForm">
    <!-- Estimate Name -->
    <mat-form-field class="full-width">
      <mat-label>Estimate Name</mat-label>
      <input matInput formControlName="estimateName" placeholder="Enter new estimate name" />
      <mat-error *ngIf="duplicateForm.get('estimateName')?.hasError('required')">
        Name is required
      </mat-error>
      <mat-error *ngIf="duplicateForm.get('estimateName')?.hasError('minlength')">
        Name must be at least 3 characters
      </mat-error>
    </mat-form-field>

    <!-- Copy All Checkbox -->
    <mat-checkbox formControlName="copyAll" class="checkbox-group-header">
      Copy All Options
    </mat-checkbox>

    <!-- Individual Copy Options -->
    <div class="checkbox-group">
      <mat-checkbox formControlName="copyDrawings">
        Include Drawings in Duplicate
      </mat-checkbox>
      <p class="checkbox-help-text">
        Copies all drawings, annotations, and drawing-related metadata
      </p>

      <mat-checkbox formControlName="copyAssemblies">
        Copy Assemblies
      </mat-checkbox>

      <mat-checkbox formControlName="copyAssignments">
        Copy Assignments
      </mat-checkbox>
    </div>
  </form>
</mat-dialog-content>

<mat-dialog-actions align="end">
  <button mat-button (click)="onCancel()">Cancel</button>
  <button
    mat-raised-button
    color="primary"
    (click)="onSubmit()"
    [disabled]="!duplicateForm.valid || (isLoading$ | async)"
  >
    Duplicate Estimate
  </button>
</mat-dialog-actions>
```

---

### 4.4 State Management (NgRx)

#### Actions

```typescript
// libs/hcui/estimates/data-access/src/lib/+state/estimates.actions.ts

import { createAction, props } from '@ngrx/store';

export const duplicateEstimate = createAction(
  '[Estimate Duplication] Duplicate Estimate',
  props<{
    payload: {
      estimateId: string;
      estimateName: string;
      copyOptions: {
        copyDrawings: boolean;
        copyAssemblies: boolean;
        copyAssignments: boolean;
        copyAll: boolean;
      };
    };
  }>()
);

export const duplicateEstimateSuccess = createAction(
  '[Estimate Duplication] Duplicate Estimate Success',
  props<{
    newEstimate: {
      estimateId: string;
      name: string;
      createdAt: string;
      drawingCount: number;
    };
  }>()
);

export const duplicateEstimateFailure = createAction(
  '[Estimate Duplication] Duplicate Estimate Failure',
  props<{ error: string }>()
);
```

#### Effects

```typescript
// Excerpt from estimates.effects.ts

@Injectable()
export class EstimatesEffects {
  duplicateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActions.duplicateEstimate),
      switchMap(({ payload }) =>
        this.estimatesService.duplicateEstimate(payload).pipe(
          map((result) =>
            EstimatesActions.duplicateEstimateSuccess({
              newEstimate: result.data,
            })
          ),
          catchError((error) =>
            of(EstimatesActions.duplicateEstimateFailure({ error: error.message }))
          )
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private estimatesService: EstimatesService
  ) {}
}
```

---

### 4.5 DTOs & Data Models

```typescript
// libs/hcui/estimates/model/src/lib/dto/estimate-copy.dto.ts

export interface EstimateCopyRequest {
  estimateId: string;
  destinationProjectId: string;
  estimateName: string;
  copyOptions: {
    copyDrawings: boolean;
    copyAssemblies: boolean;
    copyAssignments: boolean;
    copyAll: boolean;
  };
}

export interface EstimateCopyResponse {
  status: 'success' | 'error';
  data?: {
    estimateId: string;
    name: string;
    createdAt: string;
    itemCount: number;
    drawingCount: number;
    auditTrailCount: number;
  };
  code?: string;
  message?: string;
}

export interface DrawingDuplicationOptions {
  sourceEstimateId: string;
  targetEstimateId: string;
  includeAnnotations: boolean;
  preserveAuditTrailLinks: boolean;
  copyLayers: boolean;
  copyStyles: boolean;
}
```

---

## 5. Security Analysis

### Threat Model

#### T1: Unauthorized Estimate Access
**Threat**: User gains access to estimate duplication for estimates they don't own  
**Impact**: High (data breach, unauthorized copying)  
**Mitigation**:
- [ ] Verify user has "read estimate" permission on source estimate
- [ ] Verify user has "create estimate" permission in destination project
- [ ] Log all copy operations to audit trail

#### T2: Drawing Data Leakage
**Threat**: Sensitive drawing content is duplicated to unauthorized users  
**Impact**: High (IP theft, data loss)  
**Mitigation**:
- [ ] Check user has "read drawings" permission on each drawing
- [ ] Sanitize drawing metadata before duplication
- [ ] Redact sensitive information (if configured)

#### T3: Audit Trail Tampering
**Threat**: Audit trail entries are modified or deleted after duplication  
**Impact**: High (loss of traceability, regulatory violation)  
**Mitigation**:
- [ ] Audit trail entries are append-only (no UPDATE/DELETE)
- [ ] New entries created during duplication include timestamp
- [ ] Database constraints prevent modification of existing entries

#### T4: Labour Factoring Discrepancy
**Threat**: Labour factoring calculations differ between original and duplicated estimates  
**Impact**: Medium (financial impact, pricing errors)  
**Mitigation**:
- [ ] Verify labour factoring data is correctly copied
- [ ] Test labour factoring calculations before/after duplication
- [ ] Validate final pricing totals match original estimate

### Implementation Checklist

- [ ] Input validation: validate all form inputs (name, length, special characters)
- [ ] Authorization: implement permission checks before duplication
- [ ] Sanitization: sanitize drawing names, annotation text
- [ ] Logging: log all duplication operations with timestamp, user, source/target IDs
- [ ] Error handling: catch and log errors without exposing internal details
- [ ] Testing: include security-focused test cases (see Section 7)

---

## 6. Implementation Plan

### Phase 1: UI & State Management (3 days)

**Goal**: Add checkbox to duplicate dialog and wire state management

1.1 Update Dialog Template (libs/hcui/estimates/ui)
```bash
npx nx generate @nx/angular:component duplicate-dialog-enhanced --project=hcui-estimates-ui --skip-tests
```

1.2 Create NgRx Actions & Effects (libs/hcui/estimates/data-access)
```bash
# Add new actions to existing estimates.actions.ts
# Add effects to existing estimates.effects.ts
# Update selectors in estimates.selectors.ts
```

1.3 Update DTOs (libs/hcui/estimates/model)
```bash
# Edit EstimateCopyRequest to include copyDrawings option
# File: libs/hcui/estimates/model/src/lib/dto/estimate-copy.dto.ts
```

1.4 Wire State in Component
- Subscribe to `selectIsLoading$` observable
- Dispatch `duplicateEstimate` action on form submit
- Handle success/error states

1.5 Add Unit Tests
```bash
npx nx test hcui-estimates-feature --include='estimate-duplicate-dialog.component.spec.ts'
```

### Phase 2: Service & API Integration (2 days)

2.1 Extend EstimatesService
```bash
# File: libs/hcui/estimates/data-access/src/lib/services/estimates.service.ts
# Add method: duplicateEstimate(payload: EstimateCopyRequest): Observable<EstimateCopyResponse>
```

2.2 Create DrawingDuplicationService
```bash
npx nx generate @nx/angular:service drawing-duplication --project=hcui-drawings-data-access --skip-tests
```

2.3 Implement Drawing Copy Logic
- Query source estimate drawings
- For each drawing: duplicate record, copy annotations, link audit trail
- Preserve styles and layers

2.4 Implement Drawing Exclusion Logic
- When `copyDrawings = false`: unlink audit trail items, set drawing to "No Drawing"

2.5 Test API Integration
```bash
# Create integration tests
npx nx test hcui-estimates-data-access
```

### Phase 3: Testing (2 days)

3.1 Unit Tests (Estimate Coverage ≥80%)
- Dialog form validation tests
- Form submission tests
- "Copy All" checkbox logic tests
- NgRx action/selector tests

3.2 Integration Tests
- API call integration
- State updates after successful duplication
- Error handling

3.3 E2E Tests (4 scenarios)
- Scenario 1: Duplicate with drawings enabled
- Scenario 2: Duplicate with drawings disabled
- Scenario 3: Verify labour factoring consistency
- Scenario 4: Verify audit trail handling

3.4 Run Full Test Suite
```bash
npx nx test hcui-estimates-feature
npx nx test hcui-estimates-data-access
npx nx test hcui-drawings-data-access
```

### Phase 4: Code Review & Polish (1 day)

4.1 Code Formatting
```bash
npx nx format:write --files=libs/hcui/estimates
```

4.2 Linting
```bash
npx nx lint hcui-estimates-feature
npx nx lint hcui-estimates-data-access
```

4.3 Build Verification
```bash
npx nx build hcui-estimates-feature
```

4.4 Documentation
- Update README.md in affected libraries
- Document new API contract
- Add inline code comments

---

## 7. Testing Strategy & Acceptance Criteria

### Unit Tests

#### Test Case 1: Dialog Form Initialization
```
Given: EstimateDuplicateDialogComponent is created
When: Component initializes
Then:
  - Form controls are initialized with default values
  - copyAll = true, copyDrawings = true
  - Checkboxes are enabled
```

#### Test Case 2: "Copy All" Logic
```
Given: Form is initialized
When: copyAll checkbox is toggled to false
Then:
  - copyDrawings checkbox is enabled
  - copyAssemblies checkbox is enabled
  - copyAssignments checkbox is enabled

When: copyAll checkbox is toggled to true
Then:
  - All copy option checkboxes are checked
  - All copy option checkboxes are disabled
```

#### Test Case 3: Form Validation
```
Given: Form is shown
When: User enters empty estimate name and submits
Then:
  - Form shows validation error
  - Submit button is disabled
```

### Integration Tests

#### Test Case 4: Duplication with Drawings
```
Given: Estimate with 5 drawings is selected
When: User submits duplicate with copyDrawings = true
Then:
  - API is called with copyDrawings: true
  - New estimate is created
  - All 5 drawings are duplicated
  - Annotations are copied
  - Audit trail entries are updated
```

#### Test Case 5: Duplication without Drawings
```
Given: Estimate with 5 drawings and audit trail items is selected
When: User submits duplicate with copyDrawings = false
Then:
  - API is called with copyDrawings: false
  - New estimate is created
  - Drawings are NOT duplicated
  - Audit trail items are present but unlinked
  - Drawing references are set to "No Drawing"
```

### E2E Tests

#### Test Case 6: Labour Factoring Consistency (With Drawings)
```
Given: Estimate with labour factoring by drawing
When: Duplicate with copyDrawings = true
Then:
  - Labour factoring options are available in new estimate
  - Final pricing totals match original
```

#### Test Case 7: Labour Factoring Exclusion (Without Drawings)
```
Given: Estimate with labour factoring by drawing
When: Duplicate with copyDrawings = false
Then:
  - Labour factoring by drawing is not applicable
  - UI hides drawing-based factoring options
```

### Test Metrics

- **Target Coverage**: ≥80% line coverage
- **Coverage Tools**: Jest for unit/integration tests
- **E2E Framework**: Cypress or Playwright
- **Coverage Report**: Generate and verify before merge

---

## 8. Risk Assessment

### Technical Risks

#### Risk 1: Drawing Duplication Performance
**Probability**: Medium (3/5)  
**Impact**: High (5/5) — if slow, UX suffers  
**Mitigation**:
- [ ] Batch drawing queries to reduce API calls
- [ ] Use background job processing for large estimates (>100 drawings)
- [ ] Monitor API response times in staging

#### Risk 2: Audit Trail Consistency
**Probability**: Medium (3/5)  
**Impact**: High (5/5) — audit trail is critical  
**Mitigation**:
- [ ] Use database transaction to ensure atomic duplication
- [ ] Implement rollback mechanism on failure
- [ ] Test extensively with large estimates

#### Risk 3: Labour Factoring Mismatch
**Probability**: Low (2/5)  
**Impact**: Medium (4/5) — pricing errors  
**Mitigation**:
- [ ] Create comprehensive test data set
- [ ] Validate calculations in both scenarios
- [ ] Coordinate with backend team

#### Risk 4: Feature Flag Coordination
**Probability**: Low (2/5)  
**Impact**: Medium (4/5) — broken if flag not set  
**Mitigation**:
- [ ] Verify feature flag exists before development
- [ ] Test with flag enabled and disabled
- [ ] Document flag name and rollout plan

### Business Risks

- **User Confusion**: "Copy All" might be confusing. Mitigation: clear UI labels, tooltip help text
- **Data Loss**: If duplication fails, estimate might be partially created. Mitigation: transaction rollback
- **Rollout Timing**: Coordination with backend team required. Mitigation: early communication, testing in staging

---

## 9. Rollout & Migration

### Phased Deployment

#### Phase 1: Internal Testing (Week 1)
- Deploy to dev environment
- QA team validates 4 E2E scenarios
- Gather internal feedback

#### Phase 2: Staging Deployment (Week 2)
- Deploy to staging
- Backend team coordinates API changes
- Full regression testing
- Performance testing with large estimates

#### Phase 3: Gradual Production Rollout
- **Week 3**: 10% of users (feature flag: `featureDrawingDuplication: 10`)
- **Week 4**: 50% of users (feature flag: `featureDrawingDuplication: 50`)
- **Week 5**: 100% users (remove feature flag)

### Feature Flag Configuration

```json
{
  "featureDrawingDuplication": {
    "enabled": true,
    "rolloutPercentage": 10,
    "targetAudience": "estimators",
    "rolloutStartDate": "2026-02-01",
    "rolloutEndDate": "2026-02-15"
  }
}
```

### Rollback Procedure

If issues are discovered:

1. Disable feature flag: `featureDrawingDuplication: 0`
2. Users see original duplicate dialog (without drawing checkbox)
3. Existing duplicates remain unchanged
4. Engineering team investigates issue
5. Deploy fix and re-enable flag

---

## 10. Appendix

### A. References

- **Figma Design**: [Estimate Duplication Dialog](https://www.figma.com/design/5fscHHe1mWfXHSV6G52vWz/branch/VZaKbPgNx9ouugl4JuLYTT/Estimation-MEP---Main?m=auto&node-id=3401-13860&t=qHZpBAzArkeTDrqy-1)
- **Investigation Doc**: [Drawing Duplication Analysis](https://docs.google.com/document/d/1RsbChQqp_J-NqUQARoHOXIQ9KKRLUBWvCDE_dRUt0v0/edit?tab=t.yqqp8xso8e6q)
- **Specification Sheet**: [Requirements Matrix](https://docs.google.com/spreadsheets/d/1fJ-XrnX5fC3Ib4mDrdWJiHZs2GD2W3K-iMMr0Csy-xs/edit?usp=sharing)

### B. Related Issues

- HON-35306: [Duplicate Estimate with Options] Add checkbox to copy Drawings (variant)
- HON-35308: [Duplicate Estimate with Options] Add checkbox to copy Drawings (variant)

### C. Acceptance Criteria Checklist

- [ ] Checkbox appears in duplicate dialog
- [ ] "Copy All" controls drawing checkbox
- [ ] Drawings duplicated when checkbox enabled
- [ ] Drawings excluded when checkbox disabled
- [ ] Audit trail properly linked/unlinked
- [ ] Labour factoring works in both scenarios
- [ ] Styles and layers always copied
- [ ] Unit tests pass (≥80% coverage)
- [ ] E2E tests pass (all 4 scenarios)
- [ ] Code review approved
- [ ] Linting and formatting passed
- [ ] Performance acceptable
- [ ] Staging validation passed
- [ ] Ready for production rollout

### D. Glossary

| Term | Definition |
|------|-----------|
| **Estimate** | A project cost/material estimate with line items, drawings, and metadata |
| **Drawing** | CAD drawing or image associated with an estimate |
| **Annotation** | Markups or comments on a drawing |
| **Audit Trail** | Log entries tracking changes to estimates and related entities |
| **Labour Factoring** | Adjustment of labour costs based on factors like drawing complexity |
| **Copy All** | Option to duplicate all estimate options (drawings, assemblies, etc.) |

---

**Spec Version**: 1.0  
**Last Updated**: 2026-01-27  
**Status**: Ready for Development  

