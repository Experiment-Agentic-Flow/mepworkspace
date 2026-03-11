# Migration Guide: Modus 2.0 → Custom Components

This guide helps you migrate from Modus 2.0 Web Components to the custom UI components library.

## Overview

The custom components are **drop-in replacements** for Modus 2.0 components. They use the same HTML tag names (`modus-wc-*`) and API, so minimal changes are required.

## Benefits of Migration

1. **Native Angular Integration** - Components implement `ControlValueAccessor` for direct `formControlName` support
2. **Better TypeScript Support** - Full type safety and IntelliSense
3. **No Web Components Overhead** - Pure Angular components, faster rendering
4. **Easier Customization** - Full control over component implementation
5. **Same API** - Zero breaking changes during migration

## Migration Steps

### Phase 1: Update Imports

Replace legacy Modus 2.0 imports with custom component imports:

```typescript
import { 
  ModusWcButton,
  ModusWcTextInput,
  ModusWcSelect 
} from '@hcworkspace/fabui-design/ui-components';
```

### Phase 2: No Template Changes Needed

HTML templates remain exactly the same:

```html
<!-- Works with both libraries -->
<modus-wc-button color="primary" variant="fill" (buttonClick)="onClick()">
  Click Me
</modus-wc-button>
```

### Phase 3: Simplify Reactive Forms (Optional but Recommended)

With custom components, you can use `formControlName` directly:

```typescript
// Before (Modus 2.0 - bridge pattern required)
@Component({
  template: `
    <form [formGroup]="form">
      <modus-wc-text-input
        [value]="form.get('name')?.value"
        (valueChange)="form.get('name')?.setValue($event.detail.value)">
      </modus-wc-text-input>
    </form>
  `
})

// After (Custom components - direct support)
@Component({
  template: `
    <form [formGroup]="form">
      <modus-wc-text-input formControlName="name"></modus-wc-text-input>
    </form>
  `
})
```

## Migration Order (Recommended)

Migrate components in this order to minimize risk:

1. **Button** - Most used, least complex, easy to verify
2. **Text Input** - High usage, simple, easy to test
3. **Select** - Moderate complexity, test dropdown functionality
4. **Switch, Checkbox, Radio** - Simple components, test together
5. **Textarea, Number Input** - Less frequently used, migrate last

## Testing Checklist

After migrating each component:

- [ ] Visual appearance matches Modus 2.0
- [ ] All variants/colors/sizes work correctly
- [ ] Disabled states work
- [ ] Events emit correctly
- [ ] Reactive Forms integration works (if applicable)
- [ ] Dark mode works correctly
- [ ] Keyboard navigation works (for interactive components)
- [ ] Accessibility (screen readers, focus states)

## Complete Migration

Once all components are migrated:

1. Remove the legacy Modus 2.0 dependency from `package.json`.

2. Remove `defineCustomElements()` call from `apps/fabui/src/main.ts`:
   ```typescript
   // Remove this line:
   import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';
   
   // Remove this call:
   defineCustomElements().then(() => {
     // ...
   });
   ```

3. Update any remaining imports in the codebase

## Rollback Plan

If issues arise, you can rollback by:

1. Reverting import changes
2. Reinstalling Modus 2.0 package
3. Restoring `defineCustomElements()` call

Components can coexist, so you can migrate incrementally.

## Support

For issues or questions:
- Check component documentation in `src/lib/components/*/`
- Review usage examples in `USAGE_EXAMPLES.md`
- Check component source code for implementation details
