# Refactoring ::ng-deep - Better Alternatives

## Current State Analysis

We currently use `::ng-deep` in panel components for:
1. Styling Modus web component internals (`.modus-side-panel`)
2. Styling child Angular component internals (`fabui-side-panel-header`)
3. Mobile toolbar descendant selectors

## Better Solutions

### 1. CSS Custom Properties (Preferred)

**For Web Components:**
```scss
// Instead of:
:host ::ng-deep .modus-side-panel {
  background: var(--modus-wc-color-base-page);
}

// Use:
:host {
  --modus-side-panel-bg: var(--modus-wc-color-base-page);
}
```

**For Child Components:**
```scss
// Parent sets the variable
:host {
  --panel-header-background: var(--modus-wc-color-base-page);
}

// Child reads the variable
.side-panel-header {
  background: var(--panel-header-background, var(--fab-color-surface-primary));
}
```

### 2. Move Styles to Child Components

**Current Problem:**
```scss
// filter-panel.component.scss
:host ::ng-deep fabui-filter-panel-content {
  background: var(--modus-wc-color-base-page) !important;
}
```

**Solution:**
```scss
// filter-panel.component.scss - Set the variable
:host {
  --panel-content-background: var(--modus-wc-color-base-page);
}

// filter-panel-content.component.scss - Use the variable
.filter-panel-content {
  background: var(--panel-content-background, transparent);
}
```

### 3. Component Configuration via @Input()

**For dynamic behavior:**
```typescript
@Component({
  selector: 'fabui-panel-wrapper',
})
export class PanelWrapperComponent {
  @Input() panelPosition: 'relative' | 'fixed' | 'absolute' = 'relative';
  @Input() disableAnimations = false;
  @Input() backgroundColor = 'transparent';
}
```

### 4. ViewEncapsulation.None (Last Resort)

**Use only for true container components:**
```typescript
@Component({
  selector: 'fabui-panel-container',
  encapsulation: ViewEncapsulation.None,
  host: { class: 'fabui-panel-container' } // Namespace all styles
})
```

Then use BEM-style namespacing:
```scss
.fabui-panel-container {
  .fabui-panel-container__content { }
  .fabui-panel-container__header { }
}
```

## Refactoring Priority

### High Priority (Remove ::ng-deep)
1. ✅ Child component styling → Use CSS Custom Properties
2. ✅ Simple descendant selectors → Move to child or use variables

### Medium Priority (Acceptable ::ng-deep)
3. ⚠️ Modus web component internals → Keep until Modus exposes variables
4. ⚠️ Third-party components without APIs → Document why needed

### Low Priority (Keep for now)
5. ℹ️ Complex legacy components → Refactor when time permits

## Action Items

### Immediate (This Sprint)
- [ ] Audit all `::ng-deep` usage and categorize by type
- [ ] Update child components to accept CSS custom properties
- [ ] Refactor parent components to set variables instead of deep styling
- [ ] Document acceptable `::ng-deep` usage with comments

### Short-term (Next Sprint)
- [ ] Create reusable panel wrapper components with proper encapsulation
- [ ] Standardize panel configuration via @Input() properties
- [ ] Build style guide showing preferred patterns

### Long-term (Backlog)
- [ ] Request CSS custom property support from Modus team
- [ ] Consider building our own panel wrappers around Modus components
- [ ] Evaluate if ViewEncapsulation.None makes sense for container components

## Example Refactoring

### Before (filter-panel.component.scss)
```scss
:host ::ng-deep .modus-side-panel {
  position: relative !important;
  background: var(--modus-wc-color-base-page) !important;
}

:host ::ng-deep fabui-side-panel-header {
  .side-panel-header {
    background: var(--modus-wc-color-base-page) !important;
  }
}

:host ::ng-deep fabui-filter-panel-content {
  background: var(--modus-wc-color-base-page) !important;
}
```

### After - Option A: CSS Custom Properties
```scss
// filter-panel.component.scss
:host {
  // Variables for child components to read
  --fab-color-surface-primary: var(--modus-wc-color-base-page);
  --panel-content-background: var(--modus-wc-color-base-page);
  
  // Modus web component - keep ::ng-deep until they expose variables
  ::ng-deep .modus-side-panel {
    position: relative !important;
    background: var(--modus-wc-color-base-page) !important;
  }
}

// side-panel-header.component.scss (already supports this!)
.side-panel-header {
  background: var(--fab-color-surface-primary);
}

// filter-panel-content.component.scss
.filter-panel-content {
  background: var(--panel-content-background, transparent);
}
```

### After - Option B: Component Inputs
```typescript
// filter-panel.component.ts
@Component({
  template: `
    <fabui-side-panel-header 
      [backgroundColor]="panelBackground">
    </fabui-side-panel-header>
    
    <fabui-filter-panel-content
      [backgroundColor]="panelBackground">
    </fabui-filter-panel-content>
  `
})
export class FilterPanelComponent {
  panelBackground = 'var(--modus-wc-color-base-page)';
}
```

## When ::ng-deep is Acceptable

Document these cases with clear comments:

```scss
/* Web component shadow DOM - ::ng-deep required until Modus exposes CSS variables
 * TODO: Remove when Modus supports --modus-side-panel-* variables
 * Tracked in: JIRA-123
 */
:host ::ng-deep .modus-side-panel {
  position: relative !important;
}
```

## Resources

- [Angular Style Guide - Component Styles](https://angular.io/guide/component-styles)
- [CSS Custom Properties MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/--*)
- [Web Components Best Practices](https://developers.google.com/web/fundamentals/web-components/best-practices)
