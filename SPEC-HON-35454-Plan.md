# Specification: Prevent User from Selecting Assembly with Wrong Takeoff Type

## 1. Overview

- **Jira Ticket**: HON-35454
- **Goal**: Prevent users from selecting a replacement assembly with an incorrect takeoff type during the Replace Assembly workflow, ensuring data integrity and preventing mismatched assembly replacements.
- **Success Criteria**:
  - Visual feedback (icon + message) appears below the Selected Replacement table
  - Message is black when no assembly is selected or when the correct takeoff type is selected
  - Message turns red when an incorrect takeoff type assembly is selected
  - Selected Replacement grid remains empty and Replace Assembly button is disabled when takeoff type mismatch occurs
  - Translations provided for English and French
- **Priority**: Medium
- **Estimated Complexity**: Medium (5 story points)

**Quality Gates**:
-  User story present
-  Acceptance criteria testable and linked to FRs
-  Technical Context included
-  Security section completed
-  Filename follows convention

---

## 2. Background & Context

- **Business Context**: Estimators currently can select assemblies with mismatched takeoff types (Count vs Length vs Length & Count) during the Replace Assembly workflow. This leads to incorrect quantity calculations and estimate errors. By preventing selection of incompatible assemblies, we reduce estimation errors and improve data quality.

- **User Story**:
  As an estimator,
  I want to be informed when I selected an assembly with the incorrect takeoff type,
  so that I know I have to select another assembly

- **Dependencies**:
  - Existing Replace Assembly feature in libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-replace-assembly/
  - Takeoff type validation logic already exists in assembly calculation utilities
  - Design provided in Figma: https://www.figma.com/design/CNBBrVswWhMSSAG1SRZTC3/%E2%9D%96-Estimation-Component-Library?node-id=13624-54905&t=Od7HyuXSDkTM7QmH-4

---

## 3. Requirements

### 3.1 Functional Requirements

- **FR-1**: Display an icon and message below the Selected Replacement table in the Replace Assembly dialog
- **FR-2**: When no assembly is selected, display the message in black with an info icon
- **FR-3**: When an assembly with the **correct** takeoff type is selected:
  - Display the message in black
  - Fill in the Selected Replacement grid with assembly details
  - Enable the Replace Assembly button
- **FR-4**: When an assembly with the **incorrect** takeoff type is selected:
  - Display the message in red with a warning icon
  - Keep the Selected Replacement grid empty
  - Disable the Replace Assembly button
- **FR-5**: Message text must be: "Only assemblies with matching takeoff type can be selected"
- **FR-6**: Provide translations in English and French (FR: "Seuls les assemblages avec un type de décollage correspondant peuvent être sélectionnés")
- **FR-7**: Spacing must follow the Figma design specification
- **FR-8**: Takeoff type matching rules:
  - Count assembly  can only be replaced with Count assembly
  - Length assembly  can only be replaced with Length assembly
  - Length & Count assembly  can only be replaced with Length & Count assembly

### 3.2 Non-Functional Requirements

- **Performance**: Takeoff type validation must complete in <50ms to avoid UI lag
- **Security**: No XSS risk as translations are static; assembly data already sanitized by backend
- **Accessibility**:
  - Message must have appropriate ARIA labels
  - Color alone should not be the only indicator (use icons)
  - Screen reader must announce validation state changes
- **Usability**:
  - Clear visual distinction between valid/invalid states
  - Consistent with existing validation patterns in the application
  - Users should understand why they cannot select a specific assembly
- **Maintainability**:
  - Reusable validation logic component
  - Centralized takeoff type comparison function
  - Unit tests for all validation scenarios

---

## 4. Technical Architecture

### 4.1 Nx Library Structure

**Existing Libraries to Modify**:

- **libs/hcui/takeoff/estimate/feature** - Add validation message component
  - File: libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-replace-assembly/takeoff-replace-assembly.component.ts
  - File: libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-replace-assembly/takeoff-replace-assembly.component.html
  - File: libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-replace-assembly/takeoff-replace-assembly.component.scss

- **libs/hcui/takeoff/estimate/ui** - Add reusable validation message component (if needed for future reuse)

- **libs/hcui/takeoff/estimate/feature/src/lib/i18n/** - Add translation keys
  - en-US.json
  - en-GB.json
  - fr-FR.json

**Dependency Graph Impact**:

- No new dependencies introduced
- Existing dependencies maintained:
  - @hcworkspace/data-models/estimate-models (AssemblyType enum)
  - @hcworkspace/takeoff/estimate/model (EstimateLineItem interface)

---

### 4.2 Component Architecture

**Modified Components**:

**1. TakeoffReplaceAssemblyComponent** (takeoff-replace-assembly.component.ts)

- Add computed signals for validation state:
  - isTakeoffTypeMismatch = computed(() => ...)
  - canReplaceAssembly = computed(() => ...)
  - validationMessageClass = computed(() => ...)
  - validationIconClass = computed(() => ...)

- Template changes (takeoff-replace-assembly.component.html):
  - Insert validation message section after Selected Replacement grid
  - Use @if for conditional rendering
  - Bind [disabled] on Replace Assembly button to !canReplaceAssembly()

**Example Implementation**:

```typescript
// takeoff-replace-assembly.component.ts
export class TakeoffReplaceAssemblyComponent implements OnInit {
  // Existing properties...
  @Input() assemblyToReplace: EstimateLineItem;
  selectedReplacementAssembly$ = this.estimateTakeoffFacade.selectedLineItem$;

  // New computed signals for validation
  protected readonly isTakeoffTypeMismatch = computed(() => {
    const selected = this.selectedReplacementAssembly();
    if (!selected || !this.assemblyToReplace) return false;
    
    return selected.assemblyType !== this.assemblyToReplace.assemblyType;
  });

  protected readonly canReplaceAssembly = computed(() => {
    const selected = this.selectedReplacementAssembly();
    return selected && !this.isTakeoffTypeMismatch();
  });

  protected readonly validationMessageClass = computed(() => {
    return this.isTakeoffTypeMismatch() ? 'validation-message-error' : 'validation-message-info';
  });

  protected readonly validationIconClass = computed(() => {
    return this.isTakeoffTypeMismatch() ? 'ticons-content_warning' : 'ticons-content_info';
  });

  // Modify onReplaceAssembly to check validation
  onReplaceAssembly(): void {
    if (!this.canReplaceAssembly()) {
      return;
    }
    // existing logic...
  }
}
```

**Template Structure** (insert after Selected Replacement grid):

```html
<div class="selected-replacement-assembly-section">
  <mep-takeoff-selected-replacement-assembly-grid
    [selectedReplacementAssembly]="selectedReplacementAssembly$ | async"
    [originalAssemblyLengthAndCount]="originalAssemblyLengthAndCount"
  />
</div>

<!-- NEW VALIDATION MESSAGE SECTION -->
<div class="takeoff-type-validation-message" [ngClass]="validationMessageClass()">
  <i [ngClass]="validationIconClass()" aria-hidden="true"></i>
  <span>{{ t('takeoffTypeValidationMessage') }}</span>
</div>

<h2>{{ t('searchForReplacementTitle') }}</h2>
```

**Styling** (takeoff-replace-assembly.component.scss):

```scss
.takeoff-type-validation-message {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 12px 0;
  font-size: 14px;
  
  i {
    font-size: 20px;
  }
  
  &.validation-message-info {
    color: var(--color-text-primary);
    
    i {
      color: var(--color-info);
    }
  }
  
  &.validation-message-error {
    color: var(--color-error);
    
    i {
      color: var(--color-error);
    }
  }
}
```

---

### 4.3 State Management Strategy

**No NgRx changes required** - validation is synchronous and derived from existing selected assembly state:

- Use selectedReplacementAssembly$ (already exists)
- Use Angular computed() signals for reactive validation logic
- No new actions/reducers/effects needed

---

### 4.4 API Integration

**No backend changes required** - validation is purely client-side:

- Assembly takeoff type is already included in EstimateLineItem model
- Type comes from existing assembly calculation logic in calculateAssemblyType method

**Existing Data Models**:

```typescript
// From @hcworkspace/data-models/estimate-models
export enum AssemblyType {
  Count = 0,
  Length = 1,
  LengthAndCount = 2
}

// From @hcworkspace/takeoff/estimate/model
export interface EstimateLineItem {
  id: string;
  assemblyType?: AssemblyType;
  measureType?: ItemMeasureType;
  // ... other fields
}
```

---

## 5. Security Analysis

### 5.1 Threat Surface

- **No new API endpoints exposed**
- **No new data entry points** - validation uses existing assembly selection
- **No new data storage** - ephemeral UI state only
- **No third-party integrations**
- **No file operations**
- **No new authentication/authorization points**

### 5.2 Potential Threat Vectors

#### **Injection Risks**

- **XSS (Cross-Site Scripting)**: **LOW RISK**
  - Static translation strings (no user input)
  - Assembly data already sanitized by backend
  - Mitigation: Use Angular template binding (no [innerHTML])

#### **Data Exposure Risks**

- **Sensitive Data Handling**: **NONE**
  - No PII involved
  - Assembly metadata is non-sensitive business data
  - Validation state is transient (not logged)

#### **Client-Side Risks**

- **DOM Manipulation**: **NONE**
  - Uses Angular template bindings only
  - No direct DOM access

### 5.3 Security Checklist

 No bypassSecurityTrust* methods used
 No [innerHTML] bindings
 No hardcoded secrets
 No direct DOM manipulation
 No eval() or Function() constructors
 Angular sanitization applied automatically

---

## 6. Implementation Plan

### Phase 1: Component Logic (2 hours)

1. **Add computed signals to TakeoffReplaceAssemblyComponent**:
   ```bash
   # Files to modify:
   libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-replace-assembly/takeoff-replace-assembly.component.ts
   ```
   
   - Add isTakeoffTypeMismatch computed signal
   - Add canReplaceAssembly computed signal
   - Add validationMessageClass computed signal
   - Add validationIconClass computed signal
   - Modify onReplaceAssembly to check canReplaceAssembly()

2. **Update template with validation message**:
   ```bash
   libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-replace-assembly/takeoff-replace-assembly.component.html
   ```
   
   - Insert validation message section after Selected Replacement grid
   - Use @if for conditional rendering
   - Bind [disabled] on Replace Assembly button to !canReplaceAssembly()

### Phase 2: Styling & Accessibility (1 hour)

3. **Add styles**:
   ```bash
   libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-replace-assembly/takeoff-replace-assembly.component.scss
   ```
   
   - Add .takeoff-type-validation-message styles
   - Add .validation-message-info and .validation-message-error variants
   - Follow Figma spacing specifications

4. **Add ARIA attributes**:
   - role="alert" on validation message div
   - aria-live="polite" for screen reader announcements

### Phase 3: Translations (30 minutes)

5. **Add translation keys**:
   ```bash
   # Files to modify:
   libs/hcui/takeoff/estimate/feature/src/lib/i18n/en-US.json
   libs/hcui/takeoff/estimate/feature/src/lib/i18n/en-GB.json
   libs/hcui/takeoff/estimate/feature/src/lib/i18n/fr-FR.json
   ```
   
   Add under replaceAssembly section:
   ```json
   {
     "replaceAssembly": {
       "title": "Replace Assembly",
       "takeoffTypeValidationMessage": "Only assemblies with matching takeoff type can be selected"
     }
   }
   ```
   
   French translation:
   ```json
   {
     "replaceAssembly": {
       "takeoffTypeValidationMessage": "Seuls les assemblages avec un type de décollage correspondant peuvent être sélectionnés"
     }
   }
   ```

### Phase 4: Testing (3 hours)

6. **Unit tests**:
   ```bash
   libs/hcui/takeoff/estimate/feature/src/lib/components/takeoff-replace-assembly/takeoff-replace-assembly.component.spec.ts
   ```
   
   Test scenarios:
   -  No assembly selected  message is black, button disabled
   -  Count assembly selected for Count original  message black, button enabled
   -  Length assembly selected for Count original  message red, button disabled
   -  LengthAndCount assembly selected for Length original  message red, button disabled
   -  Matching assembly types  button enabled, grid filled
   -  Mismatched assembly types  button disabled, grid empty

7. **Integration tests**:
   - Test full Replace Assembly workflow with validation
   - Verify translations load correctly
   - Verify button state changes

---

## 7. Testing Strategy & Acceptance Criteria

### 7.1 Unit Tests

**Coverage Target**: >90% for modified components

**Test Cases**:

```typescript
describe('TakeoffReplaceAssemblyComponent - Takeoff Type Validation', () => {
  it('should show black message when no assembly is selected', () => {
    // Arrange
    component.assemblyToReplace = createMockAssembly(AssemblyType.Count);
    component.selectedReplacementAssembly = null;
    
    // Assert
    expect(component.isTakeoffTypeMismatch()).toBe(false);
    expect(component.validationMessageClass()).toBe('validation-message-info');
  });

  it('should show black message and enable button when takeoff types match', () => {
    // Arrange
    component.assemblyToReplace = createMockAssembly(AssemblyType.Count);
    component.selectedReplacementAssembly = createMockAssembly(AssemblyType.Count);
    
    // Assert
    expect(component.isTakeoffTypeMismatch()).toBe(false);
    expect(component.canReplaceAssembly()).toBe(true);
    expect(component.validationMessageClass()).toBe('validation-message-info');
  });

  it('should show red message and disable button when takeoff types mismatch', () => {
    // Arrange
    component.assemblyToReplace = createMockAssembly(AssemblyType.Count);
    component.selectedReplacementAssembly = createMockAssembly(AssemblyType.Length);
    
    // Assert
    expect(component.isTakeoffTypeMismatch()).toBe(true);
    expect(component.canReplaceAssembly()).toBe(false);
    expect(component.validationMessageClass()).toBe('validation-message-error');
  });

  it('should not call replaceAssembly when takeoff type mismatch', () => {
    // Arrange
    component.assemblyToReplace = createMockAssembly(AssemblyType.Count);
    component.selectedReplacementAssembly = createMockAssembly(AssemblyType.Length);
    const replaceAssemblySpy = jest.spyOn(estimateTakeoffFacade, 'replaceAssembly');
    
    // Act
    component.onReplaceAssembly();
    
    // Assert
    expect(replaceAssemblySpy).not.toHaveBeenCalled();
  });

  [
    { original: AssemblyType.Count, replacement: AssemblyType.Count, shouldMatch: true },
    { original: AssemblyType.Length, replacement: AssemblyType.Length, shouldMatch: true },
    { original: AssemblyType.LengthAndCount, replacement: AssemblyType.LengthAndCount, shouldMatch: true },
    { original: AssemblyType.Count, replacement: AssemblyType.Length, shouldMatch: false },
    { original: AssemblyType.Count, replacement: AssemblyType.LengthAndCount, shouldMatch: false },
    { original: AssemblyType.Length, replacement: AssemblyType.Count, shouldMatch: false },
    { original: AssemblyType.Length, replacement: AssemblyType.LengthAndCount, shouldMatch: false },
    { original: AssemblyType.LengthAndCount, replacement: AssemblyType.Count, shouldMatch: false },
    { original: AssemblyType.LengthAndCount, replacement: AssemblyType.Length, shouldMatch: false },
  ].forEach(({ original, replacement, shouldMatch }) => {
    it(should  replacing  with , () => {
      component.assemblyToReplace = createMockAssembly(original);
      component.selectedReplacementAssembly = createMockAssembly(replacement);
      
      expect(component.canReplaceAssembly()).toBe(shouldMatch);
    });
  });
});
```

### 7.2 Acceptance Criteria

**Functional**:

-  Icon and message appear below the Selected Replacement table
-  Message is black when no assembly is selected
-  Message is black when assembly with correct takeoff type is selected
-  Message turns red when assembly with incorrect takeoff type is selected
-  Selected Replacement grid fills in when correct type is selected
-  Selected Replacement grid stays empty when incorrect type is selected
-  Replace Assembly button is enabled when correct type is selected
-  Replace Assembly button is disabled when incorrect type is selected
-  Spacing matches Figma design
-  English translation displays correctly
-  French translation displays correctly

**Technical**:

-  Uses Angular 20+ computed() signals
-  Uses modern control flow (@if)
-  No Nx dependency graph violations
-  All new unit tests pass
-  Code coverage >90% for modified components
-  No console errors or warnings
-  Passes linting and formatting checks
-  No security vulnerabilities introduced

**Performance**:

-  Validation completes in <50ms
-  No unnecessary re-renders
-  Uses computed() for efficient reactivity

**Accessibility**:

-  Message has role="alert"
-  Screen reader announces state changes
-  Color + icon used together (not color alone)
-  Keyboard navigation works correctly

---

## 9. Risk Assessment

**Technical Risks**:

- **Risk**: AssemblyType might be undefined for some assemblies
  - **Likelihood**: Low
  - **Impact**: Medium
  - **Mitigation**: Add null/undefined checks in computed signals; default to assuming mismatch (safer)

- **Risk**: Existing assembly selection logic might not set assemblyType correctly
  - **Likelihood**: Low (existing code in calculateAssemblyType method already handles this)
  - **Impact**: Medium
  - **Mitigation**: Verify calculateAssemblyType is called for all selection paths (Assemblies, Favorites, Estimate Assemblies tabs)

**Dependency Risks**:

- **None** - No new third-party libraries

**Performance Risks**:

- **Risk**: Computed signals recalculating too frequently
  - **Likelihood**: Low (Angular's signal implementation is optimized)
  - **Impact**: Low
  - **Mitigation**: Use computed() which memoizes values and only recalculates when dependencies change

**Security Risks**:

- **None** - Static translations, no user input, existing data models

---

## 10. Rollout & Migration

- **Feature Flags**: Not required - low-risk UI enhancement
- **Breaking Changes**: None - additive change only
- **Documentation Updates**:
  - Add comment in code explaining validation logic
  - Update component README (if exists)
  - No user-facing docs needed (self-explanatory UI)

---

## 11. Appendix

### Related Tickets

- Parent/related tickets: (check Jira for related assembly validation stories)

### Reference Implementations

- **Assembly Type Calculation**: calculateAssemblyType method
- **Similar Validation Pattern**: TakeoffAssemblyComponent (see validation examples)
- **Existing Replace Assembly Component**: TakeoffReplaceAssemblyComponent

### Design Assets

- **Figma Design**: https://www.figma.com/design/CNBBrVswWhMSSAG1SRZTC3/%E2%9D%96-Estimation-Component-Library?node-id=13624-54905&t=Od7HyuXSDkTM7QmH-4
- **Screenshots**: See Jira ticket HON-35454 attachments

### AssemblyType Enum Reference

```typescript
// From @hcworkspace/data-models/estimate-models
export enum AssemblyType {
  Count = 0,        // Assembly calculated by count only
  Length = 1,       // Assembly calculated by length only
  LengthAndCount = 2  // Assembly calculated by both length and count
}
```

### Validation Logic Summary

| Original Assembly Type | Selected Assembly Type | Result |
|------------------------|------------------------|--------|
| Count | Count |  Valid |
| Count | Length |  Invalid |
| Count | LengthAndCount |  Invalid |
| Length | Length |  Valid |
| Length | Count |  Invalid |
| Length | LengthAndCount |  Invalid |
| LengthAndCount | LengthAndCount |  Valid |
| LengthAndCount | Count |  Invalid |
| LengthAndCount | Length |  Invalid |

---

**End of Specification**
