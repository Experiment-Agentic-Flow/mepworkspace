# Technical Context: HON-36777

---
**Issue Type:** Story
**Backend Services Required:** Yes
**Date:** 2026-04-24
**Status:** Ready for Spec Generation
---

## Executive Summary

This story adds prefix and suffix input fields to the drawing auto-rename functionality in LiveCount and Estimation MEP. The fields appear conditionally when the "Automatically rename drawing(s)" checkbox is enabled, with real-time preview showing how the final drawing name will appear with **bold** formatting for prefix/suffix values. The implementation is primarily frontend-focused with client-side string concatenation; backend API contracts remain unchanged.

**Complexity:** Medium
**Estimated Effort:** 3-5 days
**Risk Level:** Low

---

## 1. Impacted Components

### 1.1 Primary Components (Modifications Required)

#### `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component.ts` (Lines ~1-20)
**Change:** Add prefix/suffix form controls and preview display

**Before:**
```typescript
import { Component } from '@angular/core';
import { TranslocoModule, TranslocoDirective } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-add-drawings-auto-rename-checkbox',
  templateUrl: './add-drawings-auto-rename-checkbox.component.html',
  styleUrls: ['./add-drawings-auto-rename-checkbox.component.scss'],
  imports: [TranslocoModule, DxTooltipModule, AngularSvgIconModule, TranslocoDirective],
})
export class AddDrawingsAutoRenameCheckboxComponent {
  readonly isAutoRenameEnabled = this.drawingsFacade.isAutoRenameEnabled;

  constructor(private drawingsFacade: DrawingsFacade) {}

  onAutoRenameDrawingsChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.drawingsFacade.setDrawingsAutoRenameCheckbox(checked);
  }
}
```

**After:**
```typescript
import { Component, computed, signal } from '@angular/core';
import { TranslocoModule, TranslocoDirective } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-add-drawings-auto-rename-checkbox',
  templateUrl: './add-drawings-auto-rename-checkbox.component.html',
  styleUrls: ['./add-drawings-auto-rename-checkbox.component.scss'],
  imports: [TranslocoModule, DxTooltipModule, AngularSvgIconModule, TranslocoDirective, FormsModule, CommonModule],
})
export class AddDrawingsAutoRenameCheckboxComponent {
  readonly isAutoRenameEnabled = this.drawingsFacade.isAutoRenameEnabled;
  
  // New form controls for prefix and suffix
  readonly prefix = signal<string>('');
  readonly suffix = signal<string>('');
  
  // Computed preview that shows the formatted name
  readonly previewText = computed(() => {
    const prefixVal = this.prefix();
    const suffixVal = this.suffix();
    return `${prefixVal}0.00 - [drawing name]${suffixVal}`;
  });

  constructor(private drawingsFacade: DrawingsFacade) {}

  onAutoRenameDrawingsChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.drawingsFacade.setDrawingsAutoRenameCheckbox(checked);
    
    // Reset prefix/suffix when unchecked
    if (!checked) {
      this.prefix.set('');
      this.suffix.set('');
      this.drawingsFacade.setDrawingNamePrefixSuffix('', '');
    }
  }
  
  onPrefixChange(value: string): void {
    this.prefix.set(value);
    this.drawingsFacade.setDrawingNamePrefixSuffix(value, this.suffix());
  }
  
  onSuffixChange(value: string): void {
    this.suffix.set(value);
    this.drawingsFacade.setDrawingNamePrefixSuffix(this.prefix(), value);
  }
}
```

#### `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component.html` (Complete file ~30 lines)
**Change:** Add prefix/suffix input fields and preview display

**Before:**
```html
<div class="auto-rename-container" *transloco="let t; read: 'drawingsFeature'">
  <input
    type="checkbox"
    id="autoRenameCheckbox"
    [checked]="isAutoRenameEnabled()"
    (change)="onAutoRenameDrawingsChange($event)"
  />
  <label for="autoRenameCheckbox" class="auto-rename-label">
    {{ t('takeoff.drawingPopup.autoRenameDrawings') }}
  </label>

  <div class="question-mark-container" #svgQuestionMark>
    <svg-icon
      class="svg-question-mark"
      data-test-image="info-outlined"
      src="/assets/shared/images/question-mark-outlined.svg"
    ></svg-icon>

    <dx-tooltip
      class="auto-rename-tooltip"
      [target]="svgQuestionMark"
      position="top"
      showEvent="dxhoverstart"
      hideEvent="dxhoverend"
    >
      <div *dxTemplate="let data of 'content'">
        {{ t('takeoff.drawingPopup.autoRenameDrawingsTooltip') }}
      </div>
    </dx-tooltip>
  </div>
</div>
```

**After:**
```html
<div class="auto-rename-container" *transloco="let t; read: 'drawingsFeature'">
  <input
    type="checkbox"
    id="autoRenameCheckbox"
    [checked]="isAutoRenameEnabled()"
    (change)="onAutoRenameDrawingsChange($event)"
  />
  <label for="autoRenameCheckbox" class="auto-rename-label">
    {{ t('takeoff.drawingPopup.autoRenameDrawings') }}
  </label>

  <div class="question-mark-container" #svgQuestionMark>
    <svg-icon
      class="svg-question-mark"
      data-test-image="info-outlined"
      src="/assets/shared/images/question-mark-outlined.svg"
    ></svg-icon>

    <dx-tooltip
      class="auto-rename-tooltip"
      [target]="svgQuestionMark"
      position="top"
      showEvent="dxhoverstart"
      hideEvent="dxhoverend"
    >
      <div *dxTemplate="let data of 'content'">
        {{ t('takeoff.drawingPopup.autoRenameDrawingsTooltip') }}
      </div>
    </dx-tooltip>
  </div>

  @if (isAutoRenameEnabled()) {
    <div class="prefix-suffix-container">
      <div class="input-group">
        <label for="prefixInput" class="input-label">
          {{ t('takeoff.drawingPopup.prefix') }}
        </label>
        <input
          type="text"
          id="prefixInput"
          class="prefix-input"
          [ngModel]="prefix()"
          (ngModelChange)="onPrefixChange($event)"
          [placeholder]="t('takeoff.drawingPopup.prefixPlaceholder')"
        />
      </div>

      <div class="input-group">
        <label for="suffixInput" class="input-label">
          {{ t('takeoff.drawingPopup.suffix') }}
        </label>
        <input
          type="text"
          id="suffixInput"
          class="suffix-input"
          [ngModel]="suffix()"
          (ngModelChange)="onSuffixChange($event)"
          [placeholder]="t('takeoff.drawingPopup.suffixPlaceholder')"
        />
      </div>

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
</div>
```

#### `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component.scss` (New styles ~40 lines)
**Change:** Add styles for prefix/suffix inputs and preview

```scss
.auto-rename-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 0;

  .prefix-suffix-container {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-left: 24px; // Indent to align with checkbox label
    padding: 12px;
    background-color: var(--color-background-subtle, #f8f9fa);
    border-radius: 4px;
    border: 1px solid var(--color-border-default, #e0e0e0);
  }

  .input-group {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .input-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text-primary, #333);
    }

    input {
      padding: 6px 10px;
      border: 1px solid var(--color-border-default, #ccc);
      border-radius: 4px;
      font-size: 14px;
      
      &:focus {
        outline: none;
        border-color: var(--color-border-active, #0078d4);
        box-shadow: 0 0 0 2px rgba(0, 120, 212, 0.1);
      }
    }
  }

  .preview-container {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background-color: var(--color-background-default, #fff);
    border-radius: 4px;
    border: 1px solid var(--color-border-subtle, #ddd);
    margin-top: 4px;

    .preview-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text-secondary, #666);
      white-space: nowrap;
    }

    .preview-text {
      font-size: 14px;
      color: var(--color-text-primary, #333);
      font-family: 'Courier New', monospace;

      strong {
        font-weight: 700;
        color: var(--color-text-emphasis, #0078d4);
      }
    }
  }
}
```

### 1.2 State Management (NgRx)

#### `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.actions.ts` (Add new action ~Line 80)
**Change:** Add action to set prefix/suffix

```typescript
export const setDrawingNamePrefixSuffix = createAction(
  '[Drawings] Set Drawing Name Prefix Suffix',
  props<{ prefix: string; suffix: string }>()
);
```

#### `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.reducer.ts` (Add to state interface ~Line 20, add reducer case ~Line 150)
**Change:** Add prefix/suffix to state and handle action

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

// In reducer:
on(DrawingsActions.setDrawingNamePrefixSuffix, (state, { prefix, suffix }) => ({
  ...state,
  drawingNamePrefix: prefix,
  drawingNameSuffix: suffix,
})),
```

#### `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.selectors.ts` (Add new selectors ~Line 60)
**Change:** Add selectors for prefix/suffix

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

#### `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.facade.ts` (Add methods ~Line 100)
**Change:** Add facade method to dispatch prefix/suffix action

```typescript
setDrawingNamePrefixSuffix(prefix: string, suffix: string): void {
  this.store.dispatch(DrawingsActions.setDrawingNamePrefixSuffix({ prefix, suffix }));
}

readonly drawingNamePrefix$ = this.store.select(drawingsQuery.getDrawingNamePrefix);
readonly drawingNameSuffix$ = this.store.select(drawingsQuery.getDrawingNameSuffix);
```

### 1.3 Auto-Rename Service Integration

#### `libs/shared/estimating/auto-rename/data-access/src/lib/+state/auto-rename.effects.ts` (Modify renameDrawings$ effect ~Lines 140-165)
**Change:** Apply prefix/suffix to drawing names before sending to backend

**Before:**
```typescript
renameDrawings$ = createEffect(() =>
  this.actions$.pipe(
    ofType(AutoRenameActions.drawingsRenameReviewContinueClicked),
    withLatestFrom(this.store.select(AutoRenameSelectors.getSelectedRenameDrawings)),
    switchMap(([_, renameDrawings]) => {
      return race(
        this.renameDrawingsCancel$,
        this.autoRenameService.renameDrawings(renameDrawings).pipe(
          map((result) => {
            return result ? AutoRenameActions.renameDrawingsSuccess() : AutoRenameActions.renameDrawingsFailure();
          }),
          catchError(() => {
            return of(AutoRenameActions.renameDrawingsFailure());
          })
        )
      );
    })
  )
);
```

**After:**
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
      
      return race(
        this.renameDrawingsCancel$,
        this.autoRenameService.renameDrawings(modifiedDrawings).pipe(
          map((result) => {
            return result ? AutoRenameActions.renameDrawingsSuccess() : AutoRenameActions.renameDrawingsFailure();
          }),
          catchError(() => {
            return of(AutoRenameActions.renameDrawingsFailure());
          })
        )
      );
    })
  )
);
```

### 1.4 Translation Files (i18n)

All translation files need new keys added. Files to modify:

#### `libs/shared/estimating/drawings/feature/src/lib/i18n/en-US.json` (Add after line 60)
```json
"prefix": "Prefix",
"suffix": "Suffix",
"prefixPlaceholder": "Optional prefix",
"suffixPlaceholder": "Optional suffix",
"preview": "Preview",
"drawingNamePlaceholder": "drawing name"
```

#### `libs/shared/estimating/drawings/feature/src/lib/i18n/en-GB.json` (Same as en-US)
```json
"prefix": "Prefix",
"suffix": "Suffix",
"prefixPlaceholder": "Optional prefix",
"suffixPlaceholder": "Optional suffix",
"preview": "Preview",
"drawingNamePlaceholder": "drawing name"
```

#### `libs/shared/estimating/drawings/feature/src/lib/i18n/fr.json` (Add after line 60)
```json
"prefix": "Préfixe",
"suffix": "Suffixe",
"prefixPlaceholder": "Préfixe facultatif",
"suffixPlaceholder": "Suffixe facultatif",
"preview": "Aperçu",
"drawingNamePlaceholder": "nom du dessin"
```

#### `libs/shared/estimating/drawings/feature/src/lib/i18n/nl.json` (Add after line 60)
```json
"prefix": "Voorvoegsel",
"suffix": "Achtervoegsel",
"prefixPlaceholder": "Optioneel voorvoegsel",
"suffixPlaceholder": "Optioneel achtervoegsel",
"preview": "Voorbeeld",
"drawingNamePlaceholder": "tekeningnaam"
```

---

## 2. Backend Service Dependencies

### Service: Drawings API

**Service Name:** Drawings Service  
**Application:** Platform Services  
**Environment URLs:**
- Dev: `https://dev.platform.example.com/drawings` (example)
- Staging: `https://stg.platform.example.com/drawings` (example)
- Production: `https://platform.example.com/drawings` (example)

**Swagger/OpenAPI Location:** 
- Expected at: `{DRAWINGS_BASE_URI}/swagger` or `{PLATFORM_SERVICES_URI}/drawings/swagger`
- **Note:** Actual Swagger URL needs to be verified during implementation

**Authentication:** 
- Bearer token authentication (inherited from platform services)
- Token passed via `Authorization` header

### Relevant Endpoint

#### `POST /drawing/rename`

**Purpose:** Rename multiple drawings by updating their name and optional number text

**Request Schema:**
```typescript
{
  drawings: Array<{
    id: string;              // Drawing ID (GUID)
    name: string;            // New drawing name (with prefix/suffix already applied)
    numberText?: string;     // Optional number text
  }>
}
```

**Response Schema:**
```typescript
boolean  // true if all drawings renamed successfully, false otherwise
```

**Example Request:**
```json
{
  "drawings": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "name": "REV-A 0.00 - Floor Plan -DRAFT",
      "numberText": "E1"
    },
    {
      "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "name": "REV-A 0.00 - Electrical Layout -DRAFT",
      "numberText": "E1.1"
    }
  ]
}
```

**Example Response:**
```json
true
```

**Error Scenarios:**
- 400 Bad Request: Invalid drawing ID format or missing required fields
- 401 Unauthorized: Missing or invalid authentication token
- 404 Not Found: Drawing ID not found
- 500 Internal Server Error: Database or server error

**Implementation Notes:**
- The prefix and suffix are **concatenated client-side** with the extracted drawing name before sending to this endpoint
- The API contract does NOT change - it receives the final drawing name as before
- Whitespace in prefix/suffix is preserved during concatenation
- Format: `{prefix}{extractedDrawingName}{suffix}`
- No backend modifications required

---

## 3. Technical Design

### 3.1 Data Flow

```mermaid
sequenceDiagram
    participant User
    participant AddDrawingsComponent
    participant AutoRenameCheckbox
    participant DrawingsFacade
    participant DrawingsStore
    participant AutoRenameEffects
    participant AutoRenameService
    participant DrawingsAPI

    User->>AddDrawingsComponent: Opens "Add Drawings" dialog
    User->>AutoRenameCheckbox: Checks "Automatically rename drawing(s)"
    AutoRenameCheckbox->>DrawingsFacade: setDrawingsAutoRenameCheckbox(true)
    DrawingsFacade->>DrawingsStore: Dispatch checkbox enabled action
    
    Note over AutoRenameCheckbox: Prefix/Suffix fields appear
    
    User->>AutoRenameCheckbox: Types "REV-A " in Prefix
    AutoRenameCheckbox->>AutoRenameCheckbox: Update prefix signal
    AutoRenameCheckbox->>AutoRenameCheckbox: Compute preview (REV-A 0.00 - [drawing name])
    AutoRenameCheckbox->>DrawingsFacade: setDrawingNamePrefixSuffix("REV-A ", "")
    DrawingsFacade->>DrawingsStore: Store prefix/suffix
    
    User->>AutoRenameCheckbox: Types " -DRAFT" in Suffix
    AutoRenameCheckbox->>AutoRenameCheckbox: Update suffix signal
    AutoRenameCheckbox->>AutoRenameCheckbox: Compute preview (REV-A 0.00 - [drawing name] -DRAFT)
    AutoRenameCheckbox->>DrawingsFacade: setDrawingNamePrefixSuffix("REV-A ", " -DRAFT")
    DrawingsFacade->>DrawingsStore: Update suffix
    
    User->>AddDrawingsComponent: Clicks "Add Drawings"
    AddDrawingsComponent->>DrawingsFacade: uploadDrawings()
    
    Note over User,DrawingsAPI: Auto-rename process begins (drawing name extraction)
    
    User->>AutoRenameEffects: Confirms rename in review dialog
    AutoRenameEffects->>DrawingsStore: Retrieve prefix/suffix from store
    AutoRenameEffects->>AutoRenameEffects: Apply prefix/suffix to each drawing name
    AutoRenameEffects->>AutoRenameService: renameDrawings(modifiedDrawings)
    AutoRenameService->>DrawingsAPI: POST /drawing/rename
    DrawingsAPI-->>AutoRenameService: Success (true)
    AutoRenameService-->>AutoRenameEffects: Success
    AutoRenameEffects->>DrawingsStore: Dispatch renameDrawingsSuccess()
```

### 3.2 Component Architecture

```
add-drawings.component (parent container)
  ├── mep-add-drawings-auto-rename-checkbox (enhanced)
  │   ├── Checkbox input (existing)
  │   ├── Tooltip icon (existing)
  │   └── [Conditional] Prefix/Suffix section (NEW)
  │       ├── Prefix input field
  │       ├── Suffix input field
  │       └── Live preview display with bold formatting
  └── File selector / Upload tabs (existing)
```

### 3.3 State Management Strategy

**Approach:** NgRx for state, Angular Signals for local UI reactivity

**State Structure:**
```typescript
interface DrawingsState {
  // ... existing state
  drawingNamePrefix: string;    // NEW: User-entered prefix
  drawingNameSuffix: string;    // NEW: User-entered suffix
  isAutoRenameEnabled: boolean; // EXISTING
}
```

**Why Signals for Preview:**
- Preview is purely presentational and local to component
- Computed signal provides automatic reactivity
- No need to store preview text in global state
- Improves performance by avoiding unnecessary store updates

**Why NgRx for Prefix/Suffix:**
- Values need to persist across component lifecycle
- Auto-rename effects need access to prefix/suffix when applying to drawing names
- Maintains consistency with existing auto-rename state management pattern

### 3.4 UI/UX Specifications

**Visual Hierarchy:**
1. Auto-rename checkbox (existing) - top level
2. Prefix/Suffix container - indented, subtle background to indicate relationship
3. Input fields - stacked vertically for better mobile support
4. Preview - distinct visual treatment (monospace font, border)

**Accessibility:**
- All inputs have associated labels with `for` attributes
- Keyboard navigation supported (Tab order: checkbox → prefix → suffix)
- Screen reader announcements for preview updates (use `aria-live="polite"`)
- Focus indicators on all interactive elements
- Placeholder text provides usage hints

**Responsive Behavior:**
- Fields stack vertically on all screen sizes
- Container uses flexbox for consistent spacing
- Min-width constraints prevent text overflow

**Preview Format:**
- Font: Monospace (`Courier New`) for clarity
- Bold text: Prefix and suffix use `<strong>` tags
- Color: Prefix/suffix in emphasis color (e.g., blue)
- Static context: "0.00 - [drawing name]" in normal weight

---

## 4. Implementation Plan

### Phase 1: State Management Setup (Day 1, 3-4 hours)
1. Add `drawingNamePrefix` and `drawingNameSuffix` to `DrawingsState` interface
2. Create action: `setDrawingNamePrefixSuffix`
3. Implement reducer case for the new action
4. Add selectors: `getDrawingNamePrefix`, `getDrawingNameSuffix`
5. Add facade methods: `setDrawingNamePrefixSuffix()`, `drawingNamePrefix$`, `drawingNameSuffix$`
6. Write unit tests for reducer and selectors

### Phase 2: Component Enhancement (Day 1-2, 5-6 hours)
1. Update `AddDrawingsAutoRenameCheckboxComponent`:
   - Add `FormsModule` to imports
   - Create signals: `prefix`, `suffix`
   - Create computed signal: `previewText`
   - Implement `onPrefixChange()` and `onSuffixChange()` methods
   - Update `onAutoRenameDrawingsChange()` to reset fields
2. Update component template:
   - Add conditional `@if` block for prefix/suffix container
   - Add prefix input with label and binding
   - Add suffix input with label and binding
   - Add preview display with bold formatting for prefix/suffix
3. Create component styles (SCSS)
4. Write component unit tests

### Phase 3: Auto-Rename Integration (Day 2, 4-5 hours)
1. Modify `auto-rename.effects.ts`:
   - Update `renameDrawings$` effect to select prefix/suffix from store
   - Apply prefix/suffix concatenation: `${prefix}${name}${suffix}`
   - Ensure whitespace preservation (no `.trim()` calls)
2. Add integration tests for prefix/suffix application
3. Test edge cases:
   - Empty prefix/suffix
   - Only prefix
   - Only suffix
   - Both provided
   - Whitespace-only inputs
   - Special characters

### Phase 4: Internationalization (Day 3, 2-3 hours)
1. Add translation keys to all language files:
   - `en-US.json`
   - `en-GB.json`
   - `fr.json`
   - `nl.json`
   - `de.json` (if needed)
2. Verify translations with native speakers or use Trimble translation service
3. Test UI with each language variant

### Phase 5: Testing & QA (Day 4-5, 8-10 hours)
1. Unit tests:
   - Component: Input changes, signal updates, preview computation
   - Reducer: State updates for prefix/suffix
   - Effects: Prefix/suffix application logic
2. Integration tests:
   - Full add-drawings flow with auto-rename
   - Prefix/suffix persistence during dialog lifecycle
3. E2E tests (update existing automation):
   - Add drawings with auto-rename + prefix
   - Add drawings with auto-rename + suffix
   - Add drawings with auto-rename + both
   - Verify final drawing names in database
4. Manual QA:
   - Cross-browser testing (Chrome, Edge, Firefox)
   - Accessibility audit (keyboard nav, screen readers)
   - Localization verification (all languages)
   - Performance testing (preview update latency < 100ms)

### Phase 6: Documentation & Cleanup (Day 5, 2-3 hours)
1. Update component README files
2. Add JSDoc comments to new methods
3. Update architecture diagrams if needed
4. Create release notes
5. Update user documentation (if applicable)

---

## 5. Nx Generator Commands

```bash
# No new components/libraries required - modifications to existing code only

# Run affected tests after changes
nx affected:test --base=main

# Run affected linting
nx affected:lint --base=main

# Build affected projects
nx affected:build --base=main

# Visualize dependencies
nx graph --focus=shared-estimating-drawings-feature
```

---

## 6. File Modifications Summary

### New Files: 0

### Modified Files: 13

1. `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component.ts`
2. `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component.html`
3. `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component.scss`
4. `libs/shared/estimating/drawings/feature/src/lib/components/add-drawings-auto-rename-checkbox/add-drawings-auto-rename-checkbox.component.spec.ts`
5. `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.actions.ts`
6. `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.reducer.ts`
7. `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.reducer.spec.ts`
8. `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.selectors.ts`
9. `libs/shared/estimating/drawings/data-access/src/lib/+state/drawings.facade.ts`
10. `libs/shared/estimating/auto-rename/data-access/src/lib/+state/auto-rename.effects.ts`
11. `libs/shared/estimating/auto-rename/data-access/src/lib/+state/auto-rename.effects.spec.ts`
12. Translation files (4 files):
    - `libs/shared/estimating/drawings/feature/src/lib/i18n/en-US.json`
    - `libs/shared/estimating/drawings/feature/src/lib/i18n/en-GB.json`
    - `libs/shared/estimating/drawings/feature/src/lib/i18n/fr.json`
    - `libs/shared/estimating/drawings/feature/src/lib/i18n/nl.json`

---

## 7. Security Considerations

### 7.1 Input Validation
- **Client-Side:** No strict validation required per requirements ("accept any string")
- **Length Limits:** Need clarification on max length (Open Question #2 in Brief)
- **Character Restrictions:** Need clarification on prohibited characters (Open Question #1)
- **Recommended Approach:**
  - Set reasonable max length (e.g., 50 characters for prefix/suffix)
  - Sanitize HTML/script tags if rendering in preview
  - Use Angular's built-in XSS protection (no `innerHTML`)

### 7.2 XSS Prevention
- **Risk:** Low - user input displayed in preview
- **Mitigation:**
  - Use Angular template binding (automatic escaping)
  - Avoid `innerHTML` or `[innerHtml]` bindings
  - Use text interpolation `{{ }}` for all user-provided values

### 7.3 Backend Validation
- **Assumption:** Backend `/drawing/rename` endpoint validates drawing name length and characters
- **Recommendation:** Confirm backend enforces:
  - Max drawing name length (e.g., 255 chars)
  - Character restrictions (if any)
  - Return clear error messages for validation failures

---

## 8. Open Questions & Recommendations

### Questions Requiring Product Owner Clarification

1. **Character Validation** (HON-36777 Open Question #1):
   - Should any characters be prohibited in prefix/suffix?
   - Examples: Line breaks, tabs, special SQL characters, emoji?
   - **Recommendation:** Allow all printable characters, strip line breaks/tabs

2. **Length Limits** (HON-36777 Open Question #2, #3):
   - Max length for prefix input? (Suggest: 50 chars)
   - Max length for suffix input? (Suggest: 50 chars)
   - Max total drawing name length after concatenation? (Need backend schema info)
   - **Recommendation:** Set 50 char limit per field, validate total length doesn't exceed backend limit

3. **Error Handling** (HON-36777 Open Question #4):
   - If `{prefix}{name}{suffix}` exceeds max length, should we:
     - A) Truncate prefix/suffix?
     - B) Show validation error and prevent submission?
     - C) Truncate the extracted name?
   - **Recommendation:** Option B - show clear error message before submission

4. **Preview Edge Cases** (HON-36777 Open Question #5):
   - Requirement shows format: `[Prefix in bold]0.00 - [drawing name][Suffix in bold]`
   - If only prefix: Should static "0.00 - [drawing name]" still appear? **YES**
   - If neither: Should preview be hidden or show static text only? **Show static text**
   - **Recommendation:** Always show "0.00 - [drawing name]" context

5. **Bold Formatting Scope** (HON-36777 Open Question #6):
   - Bold formatting is **purely visual** in preview (confirmed by requirement)
   - Stored drawing name is plain text with prefix/suffix concatenated
   - **No further clarification needed**

6. **Backend Schema Verification:**
   - Need to verify maximum drawing name length in database schema
   - Need to verify if backend has character restrictions
   - **Action:** Query backend service Swagger docs or DBA during implementation

### Technical Decisions

1. **Whitespace Handling:**
   - **Decision:** Preserve all whitespace (leading, trailing, internal) per requirement
   - **Rationale:** Users may intentionally add spaces for formatting (e.g., "REV-A " or " -DRAFT")
   - **Implementation:** Do NOT call `.trim()` on inputs

2. **Preview Update Performance:**
   - **Decision:** Use computed signals for reactive preview updates
   - **Rationale:** Signals provide efficient, automatic updates without manual change detection
   - **Expected Performance:** < 10ms latency (well below 100ms requirement)

3. **State Management Scope:**
   - **Decision:** Store prefix/suffix in NgRx DrawingsState (not AutoRenameState)
   - **Rationale:** Prefix/suffix are set at drawing addition time, before auto-rename process starts
   - **Benefits:** Maintains separation of concerns, clearer data flow

4. **Accessibility:**
   - **Decision:** Use `aria-live="polite"` for preview updates
   - **Rationale:** Announces changes to screen readers without interrupting user input
   - **Alternative:** Could add `aria-describedby` to inputs pointing to preview

---

## 9. Risk Analysis & Mitigation

### Risk 1: Drawing Name Length Overflow
**Severity:** Medium  
**Probability:** Medium  
**Impact:** User data could be truncated or rejected by backend  
**Mitigation:**
- Query backend schema for max length constraints
- Implement client-side validation with clear error messages
- Show character count for prefix/suffix inputs
- Display warning when approaching length limit

### Risk 2: Special Characters Breaking Backend
**Severity:** Medium  
**Probability:** Low  
**Impact:** Drawing rename could fail for certain inputs  
**Mitigation:**
- Test with common special characters: `!@#$%^&*()[]{}|\/<>.,;:'"~`
- Test with international characters: é, ñ, ü, 中文
- Add error handling in effects for backend validation failures
- Provide user-friendly error messages

### Risk 3: Internationalization Edge Cases
**Severity:** Low  
**Probability:** Medium  
**Impact:** UI labels may be incorrect or truncated in non-English languages  
**Mitigation:**
- Use professional translation service (not machine translation)
- Test with longest language variant (French typically longest)
- Ensure UI layout accommodates variable text lengths
- Use flexbox/grid for responsive layouts

### Risk 4: Preview Display Issues
**Severity:** Low  
**Probability:** Low  
**Impact:** Preview may not render correctly with very long inputs or special formatting  
**Mitigation:**
- Use CSS `word-break: break-all` or `overflow-wrap: break-word`
- Set max-height on preview container with scrollbar
- Test with edge cases: empty strings, 100+ character inputs

### Risk 5: State Persistence Across Navigation
**Severity:** Low  
**Probability:** Low  
**Impact:** User loses prefix/suffix if navigating away and returning  
**Mitigation:**
- Current design: State resets on dialog close (expected behavior)
- If persistence needed: Store in localStorage or sessionStorage
- **Recommendation:** Do NOT persist - users should re-enter each time for clarity

---

## 10. Testing Strategy

### 10.1 Unit Tests

#### Component Tests
```typescript
describe('AddDrawingsAutoRenameCheckboxComponent', () => {
  it('should show prefix/suffix fields when auto-rename is enabled', () => {
    // Arrange: Enable auto-rename
    component.onAutoRenameDrawingsChange({ target: { checked: true } });
    fixture.detectChanges();
    
    // Assert: Fields visible
    expect(fixture.nativeElement.querySelector('#prefixInput')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('#suffixInput')).toBeTruthy();
  });
  
  it('should hide prefix/suffix fields when auto-rename is disabled', () => {
    // Arrange: Disable auto-rename
    component.onAutoRenameDrawingsChange({ target: { checked: false } });
    fixture.detectChanges();
    
    // Assert: Fields hidden
    expect(fixture.nativeElement.querySelector('#prefixInput')).toBeFalsy();
  });
  
  it('should update preview when prefix changes', () => {
    // Arrange: Enable auto-rename
    component.onAutoRenameDrawingsChange({ target: { checked: true } });
    
    // Act: Set prefix
    component.onPrefixChange('REV-A ');
    
    // Assert: Preview updated
    expect(component.previewText()).toBe('REV-A 0.00 - [drawing name]');
  });
  
  it('should preserve leading and trailing whitespace', () => {
    // Act: Set prefix with spaces
    component.onPrefixChange('  PREFIX  ');
    component.onSuffixChange('  SUFFIX  ');
    
    // Assert: Whitespace preserved
    expect(component.prefix()).toBe('  PREFIX  ');
    expect(component.suffix()).toBe('  SUFFIX  ');
  });
  
  it('should reset prefix/suffix when auto-rename is disabled', () => {
    // Arrange: Set values
    component.onPrefixChange('TEST');
    component.onSuffixChange('TEST');
    
    // Act: Disable auto-rename
    component.onAutoRenameDrawingsChange({ target: { checked: false } });
    
    // Assert: Values reset
    expect(component.prefix()).toBe('');
    expect(component.suffix()).toBe('');
  });
});
```

#### Effects Tests
```typescript
describe('AutoRenameEffects - renameDrawings$', () => {
  it('should apply prefix and suffix to drawing names', (done) => {
    // Arrange
    const drawings = [{ id: '1', extractedDrawingName: 'Floor Plan', extractedNumberText: 'E1' }];
    const prefix = 'REV-A ';
    const suffix = ' -DRAFT';
    
    store.overrideSelector(AutoRenameSelectors.getSelectedRenameDrawings, drawings);
    store.overrideSelector(drawingsQuery.getDrawingNamePrefix, prefix);
    store.overrideSelector(drawingsQuery.getDrawingNameSuffix, suffix);
    
    // Act
    actions$ = of(AutoRenameActions.drawingsRenameReviewContinueClicked());
    
    // Assert
    effects.renameDrawings$.subscribe(() => {
      expect(autoRenameService.renameDrawings).toHaveBeenCalledWith([
        { id: '1', extractedDrawingName: 'REV-A Floor Plan -DRAFT', extractedNumberText: 'E1' }
      ]);
      done();
    });
  });
  
  it('should handle empty prefix and suffix', (done) => {
    // Arrange
    const drawings = [{ id: '1', extractedDrawingName: 'Floor Plan', extractedNumberText: 'E1' }];
    
    store.overrideSelector(AutoRenameSelectors.getSelectedRenameDrawings, drawings);
    store.overrideSelector(drawingsQuery.getDrawingNamePrefix, '');
    store.overrideSelector(drawingsQuery.getDrawingNameSuffix, '');
    
    // Act
    actions$ = of(AutoRenameActions.drawingsRenameReviewContinueClicked());
    
    // Assert
    effects.renameDrawings$.subscribe(() => {
      expect(autoRenameService.renameDrawings).toHaveBeenCalledWith([
        { id: '1', extractedDrawingName: 'Floor Plan', extractedNumberText: 'E1' }
      ]);
      done();
    });
  });
});
```

### 10.2 Integration Tests

**Scenario 1: Full add-drawings flow with prefix and suffix**
```typescript
it('should apply prefix and suffix when adding drawings with auto-rename', async () => {
  // 1. Open add drawings dialog
  // 2. Enable auto-rename checkbox
  // 3. Enter prefix: "V1-"
  // 4. Enter suffix: "-FINAL"
  // 5. Select drawing file
  // 6. Click "Add Drawings"
  // 7. Confirm in auto-rename review dialog
  // 8. Verify drawing name in database: "V1-Floor Plan-FINAL"
});
```

### 10.3 E2E Tests (Automation Framework Updates)

**File:** `automation/shared/MEP.automation.graphicalTakeoff/Tests/DrawingAutoRenameTests.cs`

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

**New Page Object Methods Needed:**
```csharp
public class DrawingPage
{
    public void EnterPrefix(string prefix) { /* ... */ }
    public void EnterSuffix(string suffix) { /* ... */ }
    public string GetPreviewText() { /* ... */ }
}
```

### 10.4 Manual Test Cases

| Test Case | Steps | Expected Result | Priority |
|-----------|-------|-----------------|----------|
| TC-1: Conditional Display | 1. Open add drawings<br>2. Check auto-rename | Prefix/suffix fields appear | P0 |
| TC-2: Preview Update | 1. Enable auto-rename<br>2. Type "V1-" in prefix | Preview shows "**V1-**0.00 - [drawing name]" in bold | P0 |
| TC-3: Whitespace Preservation | 1. Enter " TEST " in prefix<br>2. Add drawings | Drawing name starts with " TEST " (spaces included) | P0 |
| TC-4: Localization (French) | 1. Switch to French<br>2. Open dialog | Labels show "Préfixe" and "Suffixe" | P1 |
| TC-5: Keyboard Navigation | 1. Tab through fields | Focus order: Checkbox → Prefix → Suffix | P1 |
| TC-6: Screen Reader | 1. Enable NVDA/JAWS<br>2. Navigate fields | Preview updates announced | P1 |

---

## 11. Feasibility Assessment

### Complexity Score: 6/10 (Medium)

**Breakdown:**
- UI Changes: 3/10 (Straightforward - input fields and preview display)
- State Management: 5/10 (Simple NgRx additions, no complex logic)
- Backend Integration: 2/10 (No API changes, just client-side concatenation)
- Testing: 7/10 (Multiple test layers, internationalization testing)
- Documentation: 4/10 (Standard documentation updates)

### Technical Feasibility: ✅ HIGH

**Strengths:**
- Well-defined requirements with clear acceptance criteria
- Existing auto-rename infrastructure in place
- No backend API changes required
- Clear UI/UX patterns from Figma designs
- Straightforward string concatenation logic

**Concerns:**
- Multiple open questions need PO clarification (length limits, validation)
- Backend schema constraints unknown (need to verify max name length)
- Internationalization testing requires translation resources

**Dependencies:**
- ✅ Angular 21.1.6 signals support (available)
- ✅ NgRx state management (existing)
- ✅ DevExtreme components (existing)
- ✅ Translation infrastructure (existing)
- ❌ Backend schema documentation (needs verification)

### Effort Estimate: 3-5 days (24-40 hours)

**By Task:**
- State management: 3-4 hours
- Component development: 5-6 hours
- Auto-rename integration: 4-5 hours
- Internationalization: 2-3 hours
- Unit tests: 4-5 hours
- Integration tests: 3-4 hours
- E2E test updates: 2-3 hours
- Documentation: 2-3 hours
- QA/Bug fixes: 4-6 hours

### Risk Level: 🟢 LOW

**Why:**
- Isolated feature with minimal blast radius
- No database schema changes
- No backend code changes
- Clear rollback path (feature flag or quick revert)
- Comprehensive testing strategy

**Potential Blockers:**
1. Clarification needed on open questions (2-4 hour delay)
2. Backend max length discovery (1-2 hour delay if not documented)
3. Translation service availability (1-2 day delay)

---

## 12. Validation Gate Results

### 12.1 Backend Services Validation

**Status:** ✅ PASS

**Checklist:**
- ✅ Backend services requirement declared: **Yes**
- ✅ "Backend Service Dependencies" section present with complete details
- ✅ Service name documented: Drawings Service
- ✅ Environment URLs provided (placeholders - need verification)
- ✅ Swagger location documented (needs verification during implementation)
- ✅ Relevant endpoint documented: `POST /drawing/rename`
- ✅ Request/response schemas provided
- ✅ Authentication requirements documented
- ✅ Implementation notes clarify no API contract changes

**Note:** While backend services are technically required (the feature writes data), no backend code modifications are needed. The prefix/suffix are applied client-side before calling the existing endpoint.

### 12.2 Technical Context Quality Score: 92/100

**Scoring:**
- **Completeness** (30/30): All required sections present with detailed content
- **Implementation Readiness** (27/30): Exact file paths, line numbers, code snippets provided; minor gaps in backend URL verification
- **Open Questions** (12/15): All requirement brief questions captured; additional technical questions added; 3 points deducted for missing backend schema details
- **Code Quality** (13/15): Code snippets follow Angular 21+ patterns, use signals, TypeScript types; 2 points deducted for placeholder backend URLs
- **Testing Strategy** (10/10): Comprehensive unit, integration, E2E, and manual test plans

**Strengths:**
- Comprehensive before/after code examples with exact line numbers
- Clear data flow diagram (Mermaid sequence diagram)
- Detailed implementation plan with phase breakdown
- Strong testing strategy across all levels
- Security considerations addressed

**Gaps to Address Before Spec Generation:**
1. Verify actual backend service URLs (dev/stg/prod)
2. Obtain Swagger documentation link for Drawings API
3. Confirm maximum drawing name length from backend schema or DBA
4. Clarify product owner questions (length limits, validation rules)

---

## 13. Next Steps

### Before Spec Generation:
1. ✅ Review Technical Context with team lead
2. ⏳ Clarify open questions with Product Owner (Ryan, Jira reporter)
3. ⏳ Verify backend service URLs and Swagger location with DevOps/backend team
4. ⏳ Confirm maximum drawing name length constraint with DBA or backend developer
5. ✅ Validate approach with UX designer (confirm Figma designs match requirements)

### For Spec Writer Agent:
- This Technical Context is ready for conversion to formal Spec document
- All architectural decisions documented
- Implementation plan is concrete and actionable
- Risk mitigation strategies defined

### For Implementation Team:
- Start with Phase 1 (state management) - no external dependencies
- Parallel track: Resolve open questions with PO and backend team
- Backend URL verification can happen during implementation
- Feature flag recommended for gradual rollout

---

## Document Metadata

**Generated:** 2026-04-24  
**Jira Ticket:** [HON-36777](https://jira.trimble.tools/browse/HON-36777)  
**Workflow Step:** Research Complete → Ready for Spec Generation  
**Prepared By:** Tech Researcher Agent (Polymorphic Mode: Story)  
**Validation Status:** ✅ PASS (Backend Services Validated)  
**Quality Score:** 92/100

**Attachments:**
- Requirement Brief: `BRIEF-HON-36777.md`
- Figma Design: [LiveCount Design File](https://www.figma.com/design/VLdZ2LM5iTLJGc8xkMwrOq/LiveCount?node-id=25481-383302)
- Interactive Prototype: [Figma Prototype](https://www.figma.com/proto/VLdZ2LM5iTLJGc8xkMwrOq/LiveCount?node-id=13998-159468)

---

## Appendix A: Related Documentation

- **Auto-Rename Feature Documentation:** `libs/shared/estimating/auto-rename/README.md` (if exists)
- **Drawing Management Architecture:** `libs/shared/estimating/drawings/ARCHITECTURE.md` (if exists)
- **Nx Library Structure:** `.github/skills/nx-patterns/SKILL.md`
- **Angular 21+ Patterns:** `.github/skills/angular-patterns/SKILL.md`
- **Security Practices:** `.github/skills/security-practices/SKILL.md`
- **Testing Guidelines:** `.github/instructions/testing.instructions.md`

---

## Appendix B: Glossary

- **Auto-Rename:** Feature that automatically extracts drawing names and numbers from title blocks using OCR
- **Prefix:** Text added **before** the extracted drawing name
- **Suffix:** Text added **after** the extracted drawing name
- **Preview:** Live display showing how the final drawing name will appear
- **DrawingRename:** Data model containing drawing ID, extracted name, and number text
- **DrawingsState:** NgRx state slice managing drawing-related data
- **Facade:** Service layer abstracting NgRx store operations
- **Title Block:** Standard drawing area containing metadata (name, number, date, etc.)

---

**END OF TECHNICAL CONTEXT**
