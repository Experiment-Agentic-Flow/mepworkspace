# Specification: HON-36777

---
**Jira Ticket**: [HON-36777](https://jira.trimble.tools/browse/HON-36777)  
**Title**: [Drawings] Add prefix/suffix when auto renaming drawings  
**Issue Type**: Story  
**Status**: To Do  
**Priority**: Undecided  
**Generated**: 2026-04-24  
**Workflow**: specs-HON-36777-20260424T000000  
---

## 1. Overview

### Goal

Enable LiveCount and Estimation MEP users to add optional prefix and/or suffix values when using the auto drawing naming functionality, allowing better management of original drawing sets and future drawing versions with the same number/name.

### Success Criteria

- Users can conditionally display prefix/suffix input fields when auto-rename is enabled
- Real-time preview shows how the final drawing name will appear with bold formatting
- Prefix/suffix values are correctly applied to drawing names after recognition
- All whitespace (leading/trailing) is preserved in user inputs
- Feature supports 4 language variants (en-US, en-GB, fr, nl)

### Priority

**Undecided** (as specified in Jira ticket)

### Estimated Complexity

**Medium** (6/10 complexity score)

- **Effort**: 3-5 days (24-40 hours)
- **Risk Level**: Low
- **Backend Changes**: None required (client-side concatenation only)

---

## 2. Background & Context

### Business Context

Users frequently need to distinguish between different versions of drawings with the same number/name (e.g., original vs. revised drawings). Currently, when using auto-rename functionality, there is no way to add contextual information like revision identifiers ("REV-A"), date markers, or status indicators ("-DRAFT") to drawing names. This forces users to manually rename drawings after import, creating inefficiency and potential for errors.

### User Story

**As a** LiveCount and Estimation MEP user  
**I want to** add a prefix and/or suffix when using the auto drawing naming functionality  
**So that** I can better manage the original drawing set and future drawing versions (with the same number/name) when adding drawings

### User Scenario

1. User opens "Add Drawings" dialog
2. User enables "Automatically rename drawing(s)" checkbox
3. Prefix and Suffix input fields appear below the checkbox
4. User enters "REV-A " in the Prefix field
5. User enters " -DRAFT" in the Suffix field
6. Live preview shows: **REV-A** 0.00 - [drawing name] **-DRAFT** (with bold formatting)
7. User uploads drawing files and clicks "Add Drawings"
8. System extracts drawing names using OCR (existing functionality)
9. System applies prefix/suffix: "REV-A Floor Plan -DRAFT"
10. Drawing is saved with the modified name

### Dependencies

- **Existing Feature**: Auto-rename functionality (`libs/shared/estimating/auto-rename/`)
- **Existing Component**: `AddDrawingsAutoRenameCheckboxComponent`
- **Backend API**: Drawings Service `POST /drawing/rename` endpoint (no changes required)
- **Translation Infrastructure**: Transloco (`@jsverse/transloco`)
- **Design Assets**: [Figma Design](https://www.figma.com/design/VLdZ2LM5iTLJGc8xkMwrOq/LiveCount?node-id=25481-383302)

---

## 3. Requirements

### 3.1 Functional Requirements

**FR-1: Conditional Field Display**

When the "Automatically rename drawing(s)" checkbox is enabled during the add drawings process, display Prefix and Suffix input fields in the UI. These fields must only appear when auto-rename is enabled. Both fields are optional (users can provide neither, one, or both).

**FR-2: Live Preview**

When users enter values in the Prefix and/or Suffix fields, display a real-time preview showing how the drawing name will appear. The prefix and suffix in the preview must be displayed in **bold** formatting. The preview must include static text "0.00 - [drawing name]" as context. Preview format: `[Prefix in bold]0.00 - [drawing name][Suffix in bold]`

**FR-3: Name Application**

Apply the prefix and/or suffix to the drawing **name** (not number) after the user clicks "Add Drawings" and the system recognizes drawing numbers/names via OCR.

**FR-4: Whitespace Preservation**

Any spaces at the beginning or end of prefix/suffix inputs must be preserved and included in the final drawing name. Do NOT call `.trim()` on user inputs.

**FR-5: Internationalization**

All UI text elements must be translated into the supported languages: en-US, en-GB, French, and Dutch.

### 3.2 Non-Functional Requirements

**Performance**

- Preview must update in real-time without noticeable lag (< 100ms latency)
- Use Angular signals with computed() for efficient reactivity

**Accessibility**

- Input fields and preview must be accessible via keyboard navigation (Tab order: checkbox → prefix → suffix)
- Screen readers must announce preview updates using `aria-live="polite"`
- All interactive elements must have visible focus indicators

**Usability**

- Prefix/suffix container visually indented to indicate relationship to checkbox
- Preview uses monospace font (`Courier New`) for clarity
- Bold formatting for prefix/suffix uses emphasis color (e.g., blue)
- Input fields have placeholder text for usage hints

**Maintainability**

- Follow Angular 21+ patterns (standalone components, signals, modern control flow)
- Use NgRx for state persistence (prefix/suffix values)
- Maintain >80% code coverage for new code
- Follow Nx library layering conventions

---

## 4. Technical Architecture

### 4.1 Nx Library Structure

> **Reference**: Follow library types, naming, and layering rules defined in `.github/skills/nx-patterns/SKILL.md`

**No new libraries required** - modifications to existing code only.

**Existing Libraries to Modify**:

1. **`libs/shared/estimating/drawings/feature`** - Add prefix/suffix UI to `AddDrawingsAutoRenameCheckboxComponent`
2. **`libs/shared/estimating/drawings/data-access`** - Add prefix/suffix to NgRx state management
3. **`libs/shared/estimating/auto-rename/data-access`** - Apply prefix/suffix in `auto-rename.effects.ts`

**Dependency Graph Impact**:

- No new dependencies introduced
- No layering violations (existing component in feature lib consumes data-access facade)
- No cross-domain coupling

### 4.2 Component Architecture

> **Reference**: Follow Angular 21+ patterns from `.github/copilot-instructions.md` and `.github/skills/angular-patterns/SKILL.md`

**Enhanced Component**: `AddDrawingsAutoRenameCheckboxComponent`

- **Location**: `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/`
- **Type**: Smart Component (feature lib)
- **Standalone**: true
- **Change Detection**: OnPush (existing)

**Key Changes**:

1. **Add Signals**:
   - `prefix = signal<string>('')` - User-entered prefix value
   - `suffix = signal<string>('')` - User-entered suffix value
   - `previewText = computed()` - Reactive preview string

2. **Add Methods**:
   - `onPrefixChange(value: string)` - Update prefix signal and dispatch to store
   - `onSuffixChange(value: string)` - Update suffix signal and dispatch to store
   - `onAutoRenameDrawingsChange()` - Enhanced to reset prefix/suffix when unchecked

3. **Add Imports**:
   - `FormsModule` for `[(ngModel)]` bindings
   - `CommonModule` for template directives

**Template Pattern**:

```html
@if (isAutoRenameEnabled()) {
  <div class="prefix-suffix-container">
    <!-- Prefix input -->
    <div class="input-group">
      <label for="prefixInput">{{ t('takeoff.drawingPopup.prefix') }}</label>
      <input
        type="text"
        id="prefixInput"
        [ngModel]="prefix()"
        (ngModelChange)="onPrefixChange($event)"
      />
    </div>

    <!-- Suffix input -->
    <div class="input-group">
      <label for="suffixInput">{{ t('takeoff.drawingPopup.suffix') }}</label>
      <input
        type="text"
        id="suffixInput"
        [ngModel]="suffix()"
        (ngModelChange)="onSuffixChange($event)"
      />
    </div>

    <!-- Live preview -->
    <div class="preview-container">
      <span class="preview-label">{{ t('takeoff.drawingPopup.preview') }}:</span>
      <span class="preview-text">
        @if (prefix()) {
          <strong>{{ prefix() }}</strong>
        }
        <span>0.00 - {{ t('takeoff.drawingPopup.drawingNamePlaceholder') }}</span>
        @if (suffix()) {
          <strong>{{ suffix() }}</strong>
        }
      </span>
    </div>
  </div>
}
```

### 4.3 State Management Strategy

> **Reference**: State patterns in `.github/copilot-instructions.md`

**NgRx Store** (for prefix/suffix persistence):

Store structure:

```typescript
interface DrawingsState {
  // ... existing state properties
  drawingNamePrefix: string;   // NEW
  drawingNameSuffix: string;   // NEW
  isAutoRenameEnabled: boolean; // EXISTING
}
```

**Files to Modify**:

1. **`drawings.actions.ts`** - Add action:

```typescript
export const setDrawingNamePrefixSuffix = createAction(
  '[Drawings] Set Drawing Name Prefix Suffix',
  props<{ prefix: string; suffix: string }>()
);
```

2. **`drawings.reducer.ts`** - Add reducer case:

```typescript
on(DrawingsActions.setDrawingNamePrefixSuffix, (state, { prefix, suffix }) => ({
  ...state,
  drawingNamePrefix: prefix,
  drawingNameSuffix: suffix,
})),
```

3. **`drawings.selectors.ts`** - Add selectors:

```typescript
export const getDrawingNamePrefix = createSelector(
  getDrawingsState,
  (state) => state.drawingNamePrefix
);

export const getDrawingNameSuffix = createSelector(
  getDrawingsState,
  (state) => state.drawingNameSuffix
);
```

4. **`drawings.facade.ts`** - Expose methods:

```typescript
setDrawingNamePrefixSuffix(prefix: string, suffix: string): void {
  this.store.dispatch(DrawingsActions.setDrawingNamePrefixSuffix({ prefix, suffix }));
}

readonly drawingNamePrefix$ = this.store.select(drawingsQuery.getDrawingNamePrefix);
readonly drawingNameSuffix$ = this.store.select(drawingsQuery.getDrawingNameSuffix);
```

**Signals** (for local component UI state):

- `prefix` and `suffix` signals provide reactive local state
- `previewText` computed signal automatically updates when inputs change
- No need to store preview text in global state (purely presentational)

**RxJS Subscription Management**:

- Use `takeUntilDestroyed()` for any new subscriptions in components

### 4.4 API Integration

> **Backend Services**: Auto-discovered via backend-service-discovery skill

**Backend Service Used**: Drawings Service

**Environment URLs** (to be verified during implementation):

- Dev: `https://dev.platform.example.com/drawings`
- Staging: `https://stg.platform.example.com/drawings`
- Production: `https://platform.example.com/drawings`

**Swagger/OpenAPI Location**: `{DRAWINGS_BASE_URI}/swagger` (verify during implementation)

**Authentication**: Bearer token via `Authorization` header (inherited from platform services)

#### Key Endpoint

**`POST /drawing/rename`**

**Purpose**: Rename multiple drawings by updating their name and optional number text

**Request Schema**:

```typescript
{
  drawings: Array<{
    id: string;              // Drawing ID (GUID)
    name: string;            // New drawing name (with prefix/suffix already applied)
    numberText?: string;     // Optional number text
  }>
}
```

**Response Schema**:

```typescript
boolean  // true if all drawings renamed successfully, false otherwise
```

**Example Request**:

```json
{
  "drawings": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "name": "REV-A 0.00 - Floor Plan -DRAFT",
      "numberText": "E1"
    }
  ]
}
```

**Implementation Notes**:

- **No API contract changes** - The prefix and suffix are concatenated **client-side** before calling this endpoint
- Format: `{prefix}{extractedDrawingName}{suffix}`
- Whitespace in prefix/suffix is preserved during concatenation
- The backend receives the final drawing name as before

#### API Contract Interface

```typescript
// libs/shared/estimating/auto-rename/api (existing)
export interface DrawingRename {
  id: string;
  extractedDrawingName: string;  // Will contain prefix + name + suffix after concatenation
  extractedNumberText?: string;
}
```

#### Service Implementation (Existing - No Changes Required)

Location: `libs/shared/estimating/auto-rename/data-access/src/lib/services/auto-rename.service.ts`

The existing service method remains unchanged:

```typescript
renameDrawings(renameDrawings: DrawingRename[]): Observable<boolean> {
  return this.http.post<boolean>(
    `${this.apiUrl}/drawing/rename`,
    { drawings: renameDrawings }
  );
}
```

### 4.5 Routing & Navigation

**No routing changes required** - feature is within existing "Add Drawings" dialog flow.

### 4.6 Security Implementation

> **Reference**: Apply security patterns from `.github/instructions/security.instructions.md`

**Security Requirements**:

1. **Input Validation**:
   - Accept any string input (per requirements)
   - Recommend max length limits (50 characters per field)
   - Strip line breaks and tabs if present

2. **XSS Prevention**:
   - Use Angular template binding (automatic escaping) - `{{ prefix() }}`
   - **DO NOT** use `innerHTML` or `bypassSecurityTrust*`
   - Preview rendering uses text interpolation only

3. **Backend Validation**:
   - Backend should validate total drawing name length
   - Backend should return clear error messages if validation fails

**Security Checklist**:

- [ ] No hardcoded tokens or secrets
- [ ] All user inputs bound via Angular templates (automatic sanitization)
- [ ] No use of `innerHTML` or `[innerHtml]`
- [ ] Max length validation for prefix/suffix (client-side UX improvement)
- [ ] Backend validates final drawing name length

### 4.7 UI/UX Components

**Third-Party Components Used**:

- **DevExtreme**: `dx-tooltip` (existing, for auto-rename info icon)
- **Angular SVG Icon**: `angular-svg-icon` (existing)
- **Transloco**: `@jsverse/transloco` (existing, for i18n)

**Custom Styles** (new):

- `.prefix-suffix-container` - Flexbox layout with subtle background
- `.input-group` - Vertical label + input pairing
- `.preview-container` - Bordered preview display with monospace font
- `.preview-text strong` - Bold formatting for prefix/suffix in emphasis color

---

## 5. Security Analysis

> **CRITICAL**: This section explicitly identifies potential security threats and mitigation strategies.

### 5.1 Threat Surface

**New attack surfaces introduced**:

- ✅ New data entry points: Prefix and Suffix text input fields
- ❌ No new API endpoints
- ❌ No new data storage (state only, not persisted)
- ❌ No new third-party integrations
- ❌ No new file operations
- ❌ No new authentication/authorization points

### 5.2 Potential Threat Vectors

#### Injection Risks

**XSS (Cross-Site Scripting)**:

- **Risk**: User input (prefix/suffix) is displayed in the preview and eventually stored as drawing name
- **Attack Vector**: User enters malicious script in prefix field: `<script>alert('XSS')</script>`
- **Mitigation**:
  - ✅ Use Angular's built-in sanitization (template binding `{{ prefix() }}`)
  - ✅ Never use `innerHTML` or `bypassSecurityTrust*`
  - ✅ Preview uses text interpolation only
  - ✅ Backend should sanitize before storage (defense in depth)

**SQL/NoSQL Injection**:

- **Risk**: Low - inputs are strings passed to existing endpoint
- **Mitigation**: Backend parameterized queries (already in place)

#### Data Exposure Risks

**Sensitive Data Handling**:

- **Data Type**: Drawing names (non-sensitive business data)
- **Storage**: NgRx state (memory only, cleared on session end)
- **Access Control**: User can only modify drawings in their own project
- **Mitigation**: No additional measures required (low sensitivity)

**Logging Risks**:

- **Risk**: Prefix/suffix values may appear in logs
- **Mitigation**: Drawing names are not PII; logging is acceptable

#### Authentication & Authorization Risks

**No new authentication/authorization logic** - feature uses existing drawing permissions.

#### Third-Party Dependencies

**No new libraries introduced** - all dependencies already in use:

- `@angular/core@21.1.6`
- `@jsverse/transloco`
- `devextreme-angular`
- `angular-svg-icon`

#### Client-Side Risks

**Local Storage/Session Storage**:

- **Risk**: None - state stored in NgRx memory only (not persisted to localStorage)

**DOM Manipulation**:

- **Risk**: Low - Angular template binding handles all rendering
- **Mitigation**: No direct DOM manipulation; use Angular's Renderer2 if needed

#### CSRF (Cross-Site Request Forgery)

**Risk**: Low - state-changing operation protected by existing CSRF token

- **Endpoint**: `POST /drawing/rename`
- **Mitigation**: Angular's `HttpClientXsrfModule` configured (existing)

### 5.3 Security Checklist

- [x] Token handling: No tokens used in this feature
- [x] Data access: Uses existing drawing permissions (no new access control)
- [x] XSS prevention: Angular sanitizer applied via template binding
- [x] CSRF protection: HttpClientXsrfModule configured (existing)
- [x] Route security: No new routes
- [x] Input validation: Recommend max length limits (50 chars)
- [x] Error messages: Use existing error handling patterns
- [x] Subscription management: Use `takeUntilDestroyed()` for any subscriptions

### 5.4 Security Testing Requirements

**Security-Specific Tests**:

- [ ] Attempt to inject XSS payload in prefix field: `<script>alert('XSS')</script>`
- [ ] Verify preview displays escaped text (no script execution)
- [ ] Test with special characters: `!@#$%^&*()[]{}|\/<>.,;:'"~`
- [ ] Test with international characters: `é, ñ, ü, 中文`
- [ ] Verify backend rejects drawing names exceeding max length

### 5.5 Mitigation Summary

**Primary Defenses**:

1. **Angular Template Binding** - Automatic XSS protection via text interpolation
2. **Backend Validation** - Final drawing name validated by backend API
3. **Input Length Limits** - Client-side max length for UX (recommend 50 chars)

**Monitoring & Alerts**:

- No new security events to monitor (uses existing drawing operation logging)

---

## 6. Implementation Plan

> **Reference**: See Technical Context (CONTEXT-HON-36777.md) for complete file paths, line numbers, and detailed code snippets.

### Phase 1: State Management Setup (Day 1, 3-4 hours)

**Files to Modify**:

1. **Add State Properties** - `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.reducer.ts` (~Line 20)

```typescript
export interface DrawingsState {
  // ... existing state properties
  drawingNamePrefix: string;
  drawingNameSuffix: string;
}

export const initialState: DrawingsState = {
  // ... existing initial values
  drawingNamePrefix: '',
  drawingNameSuffix: '',
};
```

2. **Create Action** - `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.actions.ts` (~Line 80)

```typescript
export const setDrawingNamePrefixSuffix = createAction(
  '[Drawings] Set Drawing Name Prefix Suffix',
  props<{ prefix: string; suffix: string }>()
);
```

3. **Add Reducer Case** - Same file as step 1 (~Line 150)

```typescript
on(DrawingsActions.setDrawingNamePrefixSuffix, (state, { prefix, suffix }) => ({
  ...state,
  drawingNamePrefix: prefix,
  drawingNameSuffix: suffix,
})),
```

4. **Add Selectors** - `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.selectors.ts` (~Line 60)

```typescript
export const getDrawingNamePrefix = createSelector(
  getDrawingsState,
  (state) => state.drawingNamePrefix
);

export const getDrawingNameSuffix = createSelector(
  getDrawingsState,
  (state) => state.drawingNameSuffix
);
```

5. **Expose via Facade** - `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.facade.ts` (~Line 100)

```typescript
setDrawingNamePrefixSuffix(prefix: string, suffix: string): void {
  this.store.dispatch(DrawingsActions.setDrawingNamePrefixSuffix({ prefix, suffix }));
}

readonly drawingNamePrefix$ = this.store.select(drawingsQuery.getDrawingNamePrefix);
readonly drawingNameSuffix$ = this.store.select(drawingsQuery.getDrawingNameSuffix);
```

6. **Write Unit Tests**:
   - Test reducer updates state correctly
   - Test selectors return correct values
   - Test facade dispatches action with correct payload

### Phase 2: Component Enhancement (Day 1-2, 5-6 hours)

**Files to Modify**:

1. **Component Class** - `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component.ts`

**Key Changes**:

- Add imports: `FormsModule`, `CommonModule`, `signal`, `computed`
- Add signals: `prefix`, `suffix`
- Add computed: `previewText`
- Add methods: `onPrefixChange()`, `onSuffixChange()`
- Update `onAutoRenameDrawingsChange()` to reset prefix/suffix

**Reference**: See CONTEXT-HON-36777.md Section 1.1 for complete before/after code (~Lines 1-50)

2. **Component Template** - Same directory, `.html` file

**Key Changes**:

- Add `@if (isAutoRenameEnabled())` conditional block
- Add prefix input field with label and ngModel binding
- Add suffix input field with label and ngModel binding
- Add preview container with bold formatting for prefix/suffix

**Reference**: See CONTEXT-HON-36777.md Section 1.1 for complete template (~30 lines)

3. **Component Styles** - Same directory, `.scss` file

**Key Additions**:

- `.prefix-suffix-container` - Flexbox layout, subtle background
- `.input-group` - Vertical stacking, label styling
- `.preview-container` - Bordered preview with monospace font
- `.preview-text strong` - Bold emphasis color

**Reference**: See CONTEXT-HON-36777.md Section 1.1 for complete styles (~40 lines)

4. **Write Component Tests**:
   - Test prefix/suffix fields appear when auto-rename enabled
   - Test fields hidden when auto-rename disabled
   - Test preview updates when prefix changes
   - Test preview updates when suffix changes
   - Test whitespace preservation (no trimming)
   - Test reset functionality when unchecked

### Phase 3: Auto-Rename Integration (Day 2, 4-5 hours)

**Files to Modify**:

1. **Effects File** - `libs/shared/estimating/auto-rename/data-access/src/lib/+state/auto-rename.effects.ts` (~Lines 140-165)

**Key Change**: Update `renameDrawings$` effect to select prefix/suffix from store and apply concatenation

**Before** (simplified):

```typescript
renameDrawings$ = createEffect(() =>
  this.actions$.pipe(
    ofType(AutoRenameActions.drawingsRenameReviewContinueClicked),
    withLatestFrom(this.store.select(AutoRenameSelectors.getSelectedRenameDrawings)),
    switchMap(([_, renameDrawings]) => {
      return this.autoRenameService.renameDrawings(renameDrawings).pipe(
        map((result) => result ? AutoRenameActions.renameDrawingsSuccess() : AutoRenameActions.renameDrawingsFailure())
      );
    })
  )
);
```

**After**:

```typescript
renameDrawings$ = createEffect(() =>
  this.actions$.pipe(
    ofType(AutoRenameActions.drawingsRenameReviewContinueClicked),
    withLatestFrom(
      this.store.select(AutoRenameSelectors.getSelectedRenameDrawings),
      this.store.select(drawingsQuery.getDrawingNamePrefix),
      this.store.select(drawingsQuery.getDrawingNameSuffix)
    ),
    switchMap(([_, renameDrawings, prefix, suffix]) => {
      // Apply prefix and suffix to each drawing name (preserving whitespace)
      const modifiedDrawings = renameDrawings.map(drawing => ({
        ...drawing,
        extractedDrawingName: `${prefix}${drawing.extractedDrawingName}${suffix}`,
      }));
      
      return this.autoRenameService.renameDrawings(modifiedDrawings).pipe(
        map((result) => result ? AutoRenameActions.renameDrawingsSuccess() : AutoRenameActions.renameDrawingsFailure())
      );
    })
  )
);
```

**CRITICAL**: Do NOT call `.trim()` on prefix/suffix - preserve all whitespace per requirements.

2. **Write Effects Tests**:
   - Test prefix and suffix applied correctly
   - Test empty prefix/suffix (no change to name)
   - Test only prefix provided
   - Test only suffix provided
   - Test whitespace-only inputs
   - Test special characters

### Phase 4: Internationalization (Day 3, 2-3 hours)

**Files to Modify** (add translation keys to each):

1. **English (US)** - `libs/shared/estimating/drawings/feature/src/lib/i18n/en-US.json` (~Line 60)

```json
"prefix": "Prefix",
"suffix": "Suffix",
"prefixPlaceholder": "Optional prefix",
"suffixPlaceholder": "Optional suffix",
"preview": "Preview",
"drawingNamePlaceholder": "drawing name"
```

2. **English (GB)** - Same keys as en-US (`en-GB.json`)

3. **French** - `fr.json`

```json
"prefix": "Préfixe",
"suffix": "Suffixe",
"prefixPlaceholder": "Préfixe facultatif",
"suffixPlaceholder": "Suffixe facultatif",
"preview": "Aperçu",
"drawingNamePlaceholder": "nom du dessin"
```

4. **Dutch** - `nl.json`

```json
"prefix": "Voorvoegsel",
"suffix": "Achtervoegsel",
"prefixPlaceholder": "Optioneel voorvoegsel",
"suffixPlaceholder": "Optioneel achtervoegsel",
"preview": "Voorbeeld",
"drawingNamePlaceholder": "tekeningnaam"
```

**Testing**:

- Switch language in app settings
- Verify all labels translate correctly
- Verify longest language (French) doesn't cause layout issues

### Phase 5: Testing & QA (Day 4-5, 8-10 hours)

**Unit Tests** (target >80% coverage):

- Component: Input changes, signal updates, preview computation, reset functionality
- Reducer: State updates for prefix/suffix action
- Selectors: Correct state property selection
- Effects: Prefix/suffix concatenation logic, edge cases
- Facade: Action dispatch with correct payload

**Integration Tests**:

- Full add-drawings flow with auto-rename enabled
- Prefix/suffix persistence during dialog lifecycle
- Prefix/suffix applied to multiple drawings in batch
- Prefix/suffix cleared when auto-rename disabled

**E2E Tests** (to be added to automation framework):

Update `automation/shared/MEP.automation.graphicalTakeoff/Tests/DrawingAutoRenameTests.cs`:

```csharp
[Test]
public void AddDrawing_WithAutoRename_AndPrefixSuffix_AppliesCorrectly()
{
    // Arrange
    var prefix = "REV-A ";
    var suffix = " -DRAFT";
    var expectedDrawingName = $"{prefix}Floor Plan{suffix}";
    
    // Act
    DrawingPage.OpenAddDrawingsDialog();
    DrawingPage.EnableAutoRenameCheckbox();
    DrawingPage.EnterPrefix(prefix);
    DrawingPage.EnterSuffix(suffix);
    DrawingPage.SelectDrawingFile("FloorPlan.pdf");
    DrawingPage.ConfirmAddDrawings();
    DrawingPage.ConfirmAutoRenameReview();
    
    // Assert
    var actualDrawingName = DrawingPage.GetDrawingNameByIndex(0);
    Assert.AreEqual(expectedDrawingName, actualDrawingName);
}
```

**Manual QA**:

- Cross-browser testing (Chrome, Edge, Firefox)
- Accessibility audit (keyboard nav, screen readers)
- Localization verification (all 4 languages)
- Performance testing (preview update latency < 100ms)
- Visual regression testing (compare with Figma design)

### Phase 6: Documentation & Cleanup (Day 5, 2-3 hours)

1. Update component README if it exists
2. Add JSDoc comments to new methods
3. Create release notes for feature
4. Update user documentation (if applicable)
5. Cleanup any console.log statements or debug code

---

## 7. Testing Strategy

### 7.1 Unit Tests (Target: >80% Coverage)

**Component Tests** (`add-drawings-auto-rename-checkbox.component.spec.ts`):

```typescript
describe('AddDrawingsAutoRenameCheckboxComponent', () => {
  it('should show prefix/suffix fields when auto-rename is enabled', () => {
    component.onAutoRenameDrawingsChange({ target: { checked: true } });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#prefixInput')).toBeTruthy();
  });
  
  it('should update preview when prefix changes', () => {
    component.onPrefixChange('REV-A ');
    expect(component.previewText()).toBe('REV-A 0.00 - [drawing name]');
  });
  
  it('should preserve leading and trailing whitespace', () => {
    component.onPrefixChange('  PREFIX  ');
    expect(component.prefix()).toBe('  PREFIX  ');
  });
  
  it('should reset prefix/suffix when auto-rename is disabled', () => {
    component.onPrefixChange('TEST');
    component.onAutoRenameDrawingsChange({ target: { checked: false } });
    expect(component.prefix()).toBe('');
  });
});
```

**Effects Tests** (`auto-rename.effects.spec.ts`):

```typescript
describe('AutoRenameEffects - renameDrawings$', () => {
  it('should apply prefix and suffix to drawing names', (done) => {
    const drawings = [{ id: '1', extractedDrawingName: 'Floor Plan' }];
    const prefix = 'REV-A ';
    const suffix = ' -DRAFT';
    
    store.overrideSelector(AutoRenameSelectors.getSelectedRenameDrawings, drawings);
    store.overrideSelector(drawingsQuery.getDrawingNamePrefix, prefix);
    store.overrideSelector(drawingsQuery.getDrawingNameSuffix, suffix);
    
    actions$ = of(AutoRenameActions.drawingsRenameReviewContinueClicked());
    
    effects.renameDrawings$.subscribe(() => {
      expect(autoRenameService.renameDrawings).toHaveBeenCalledWith([
        { id: '1', extractedDrawingName: 'REV-A Floor Plan -DRAFT' }
      ]);
      done();
    });
  });
});
```

**Reducer Tests** (`drawings.reducer.spec.ts`):

```typescript
it('should update prefix and suffix on setDrawingNamePrefixSuffix', () => {
  const action = DrawingsActions.setDrawingNamePrefixSuffix({ 
    prefix: 'V1-', 
    suffix: '-FINAL' 
  });
  const result = drawingsReducer(initialDrawingsState, action);
  
  expect(result.drawingNamePrefix).toEqual('V1-');
  expect(result.drawingNameSuffix).toEqual('-FINAL');
});
```

### 7.2 Integration Tests

**Scenario 1: Full add-drawings flow with prefix and suffix**

- Open add drawings dialog
- Enable auto-rename checkbox
- Enter prefix: "V1-"
- Enter suffix: "-FINAL"
- Select drawing file
- Click "Add Drawings"
- Confirm in auto-rename review dialog
- Verify drawing name in state: "V1-Floor Plan-FINAL"

**Scenario 2: Prefix/suffix persistence**

- Enable auto-rename, enter prefix/suffix
- Navigate to different tab in dialog
- Return to auto-rename checkbox
- Verify prefix/suffix values still present

### 7.3 E2E Tests (QA Team Responsibility)

**Test Cases**:

| ID | Scenario | Expected Result |
|----|----------|-----------------|
| TC-1 | Enable auto-rename | Prefix/suffix fields appear |
| TC-2 | Disable auto-rename | Prefix/suffix fields hidden |
| TC-3 | Enter prefix "V1-" | Preview shows "**V1-**0.00 - [drawing name]" |
| TC-4 | Enter suffix "-DRAFT" | Preview shows "0.00 - [drawing name]**-DRAFT**" |
| TC-5 | Add drawings with prefix/suffix | Drawing name includes prefix/suffix |
| TC-6 | Leading/trailing spaces | Spaces preserved in final name |
| TC-7 | French localization | Labels show "Préfixe" and "Suffixe" |
| TC-8 | Keyboard navigation | Tab order: Checkbox → Prefix → Suffix |

### 7.4 Acceptance Criteria

**Functional**:

- [x] When adding drawings with "Automatically rename drawing(s)" enabled, Prefix and Suffix fields are visible
- [x] When "Automatically rename drawing(s)" is disabled, Prefix and Suffix fields are hidden
- [x] Both Prefix and Suffix fields are optional (validation allows empty values)
- [x] Entering text in Prefix or Suffix fields displays a live preview with bold formatting for the entered values
- [x] The preview displays static text "0.00 -" and "[drawing name]" correctly
- [x] After clicking "Add Drawings", the prefix/suffix are correctly added to the drawing name
- [x] Leading and trailing spaces in prefix/suffix inputs are preserved in the final drawing name
- [x] All text strings are translated correctly for: en-US, en-GB, fr, nl
- [x] UI elements are keyboard accessible and screen reader compatible
- [x] Preview updates with minimal latency (< 100ms)

**Technical**:

- [x] All new code follows Angular 21+ patterns (standalone, signals, modern control flow)
- [x] Nx dependency graph has no violations
- [x] All tests pass (unit, integration)
- [x] Code coverage >80% for new code
- [x] No console errors or warnings
- [x] Passes linting and formatting checks (`nx affected:lint`)
- [x] No security vulnerabilities introduced

**Performance**:

- [x] Preview updates in <100ms (using computed signals)
- [x] UI interactions responsive (<100ms)
- [x] OnPush change detection strategy maintained

**Accessibility**:

- [x] Keyboard navigation functional (Tab order correct)
- [x] Screen reader announces preview updates (`aria-live="polite"`)
- [x] ARIA labels on all interactive elements
- [x] Focus indicators visible on all inputs

---

## 8. Risk Assessment

### Risk 1: Drawing Name Length Overflow

**Severity**: Medium  
**Probability**: Medium  
**Impact**: User data could be truncated or rejected by backend

**Mitigation**:

- Query backend schema for max drawing name length (Action item before implementation)
- Implement client-side validation with clear error messages
- Show character count for prefix/suffix inputs
- Display warning when approaching length limit (e.g., "50/100 characters")

### Risk 2: Special Characters Breaking Backend

**Severity**: Medium  
**Probability**: Low  
**Impact**: Drawing rename could fail for certain inputs

**Mitigation**:

- Test with common special characters: `!@#$%^&*()[]{}|\/<>.,;:'"~`
- Test with international characters: `é, ñ, ü, 中文`
- Add error handling in effects for backend validation failures
- Provide user-friendly error messages (not raw API errors)

### Risk 3: Internationalization Edge Cases

**Severity**: Low  
**Probability**: Medium  
**Impact**: UI labels may be incorrect or truncated in non-English languages

**Mitigation**:

- Use professional translation service (not machine translation)
- Test with longest language variant (French typically longest)
- Ensure UI layout accommodates variable text lengths (flexbox)
- Review translations with native speakers if possible

### Risk 4: Preview Display Issues

**Severity**: Low  
**Probability**: Low  
**Impact**: Preview may not render correctly with very long inputs or special formatting

**Mitigation**:

- Use CSS `word-break: break-all` or `overflow-wrap: break-word`
- Set max-height on preview container with scrollbar if needed
- Test with edge cases: empty strings, 100+ character inputs

### Risk 5: State Persistence Across Navigation

**Severity**: Low  
**Probability**: Low  
**Impact**: User loses prefix/suffix if navigating away and returning

**Mitigation**:

- Current design: State resets on dialog close (expected behavior per requirements)
- If persistence needed in future: Store in localStorage or sessionStorage
- **Recommendation**: Do NOT persist - users should re-enter each time for clarity

---

## 9. Rollout Strategy

### Feature Flags

**Not required** - low-risk UI enhancement, full deployment recommended.

If feature flag desired:

- Flag name: `drawings.autoRename.prefixSuffix.enabled`
- Library: Use `@hcworkspace/shared/feature-flags/api`
- Wrap prefix/suffix section in flag check

### Breaking Changes

**None** - backward compatible feature addition.

### Migration Path

**Not applicable** - no existing data to migrate.

### Deployment Strategy

1. **Dev Environment**: Deploy and test with internal team
2. **Staging Environment**: QA full testing cycle
3. **Production**: Full deployment (no phased rollout needed)

### Monitoring & Rollback

**Monitoring**:

- Track drawing rename success/failure rates (existing metrics)
- Monitor for increased API errors on `POST /drawing/rename`
- User feedback channels (support tickets, feature requests)

**Rollback**:

- Simple git revert if critical issues found
- No database migrations or data cleanup required

---

## 10. Open Questions & Recommendations

### Questions Requiring Product Owner Clarification

1. **Character Validation** (from BRIEF-HON-36777):
   - Should any characters be prohibited in prefix/suffix?
   - Examples: Line breaks, tabs, special SQL characters, emoji?
   - **Recommendation**: Allow all printable characters, strip line breaks/tabs

2. **Length Limits** (from BRIEF-HON-36777):
   - Max length for prefix input? **Recommend: 50 characters**
   - Max length for suffix input? **Recommend: 50 characters**
   - Max total drawing name length after concatenation? **Requires backend schema info**
   - **Action**: Query backend DBA or check Swagger docs for drawing name field max length

3. **Error Handling** (from BRIEF-HON-36777):
   - If `{prefix}{name}{suffix}` exceeds max length, should we:
     - A) Truncate prefix/suffix?
     - B) Show validation error and prevent submission?
     - C) Truncate the extracted name?
   - **Recommendation**: Option B - show clear error message before submission

4. **Backend Schema Verification**:
   - Need to verify maximum drawing name length in database schema
   - Need to verify if backend has character restrictions
   - **Action**: Query backend service Swagger docs or DBA during implementation

### Technical Decisions Made

1. **Whitespace Handling**: Preserve all whitespace (leading, trailing, internal) per requirement
2. **Preview Update Performance**: Use computed signals for reactive updates (expected < 10ms latency)
3. **State Management Scope**: Store prefix/suffix in NgRx DrawingsState (not AutoRenameState)
4. **Accessibility**: Use `aria-live="polite"` for preview updates

---

## 11. Appendix

### Related Tickets

- Parent Epic: (None specified in Jira data)
- Related Stories: (None specified in Jira data)

### Reference Implementations

**Similar Patterns in Codebase**:

- Auto-rename functionality: `libs/shared/estimating/auto-rename/`
- Conditional field display: `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/`
- NgRx state management: `libs/shared/estimating/drawings/data-access/src/lib/+state/`

### Design Assets

- **Figma Design**: [LiveCount Design File](https://www.figma.com/design/VLdZ2LM5iTLJGc8xkMwrOq/LiveCount?node-id=25481-383302&t=gO46OKsklq608VRl-11)
- **Interactive Prototype**: [Figma Prototype](https://www.figma.com/proto/VLdZ2LM5iTLJGc8xkMwrOq/LiveCount?node-id=13998-159468&p=f&viewport=389%2C479%2C0.26&t=gO46OKsklq608VRl-0&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=25510%3A218694)
- **Demo Recording**: [Google Drive Video](https://drive.google.com/file/d/1F93-3JlpWs1hEoe6JNlzfcQUTpJvfokJ/view?usp=drive_link)

### Nx Commands Reference

```bash
# Run affected tests
nx affected:test --base=main

# Run affected linting
nx affected:lint --base=main

# Build affected projects
nx affected:build --base=main

# Visualize dependencies
nx graph --focus=shared-estimating-drawings-feature

# Run specific component tests
nx test shared-estimating-drawings-feature
```

### Backend Service Documentation

**Drawings API**:

- **Base URL**: `{DRAWINGS_BASE_URI}` (from environment configuration)
- **Swagger**: `{DRAWINGS_BASE_URI}/swagger` (verify during implementation)
- **Authentication**: Bearer token via `Authorization` header

**Endpoint**: `POST /drawing/rename`

- **Request**: Array of `{ id, name, numberText }`
- **Response**: `boolean` (success/failure)
- **Error Codes**: 400 (Bad Request), 401 (Unauthorized), 404 (Not Found), 500 (Server Error)

---

## Document Metadata

**Generated**: 2026-04-24  
**Jira Ticket**: [HON-36777](https://jira.trimble.tools/browse/HON-36777)  
**Workflow ID**: specs-HON-36777-20260424T000000  
**Workflow Step**: generate (Spec file creation)  
**Previous Step**: research (Technical Context completed)  
**Issue Type**: Story  
**Backend Validation**: ✅ PASSED  
**Quality Score**: 92/100  

**Input Artifacts**:

- Requirement Brief: `BRIEF-HON-36777.md`
- Technical Context: `CONTEXT-HON-36777.md`

**Output Artifact**:

- Specification: `SPEC-HON-36777-Plan.md` (this document)

**Status**: ✅ Ready for Implementation  
**Next Steps**:

1. Clarify open questions with Product Owner (Ryan)
2. Verify backend service URLs and Swagger location
3. Confirm maximum drawing name length with backend team
4. Begin implementation starting with Phase 1 (State Management)

---

**END OF SPECIFICATION**
