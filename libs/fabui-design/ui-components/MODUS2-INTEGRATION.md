# Modus 2.0 Integration Guide

This document describes how the Modusy Angular wrapper components integrate with the Modus 2.0 web components.

## Overview

The `@hcworkspace/fabui-design/ui-components` library provides Angular wrapper components that can operate in two modes:

1. **Modusy Mode** (default): Components render their own Angular templates with custom styling
2. **Modus 2.0 Mode**: Components act as passthroughs, letting the registered Modus 2.0 web components handle rendering

## How It Works

### Mode Detection

Each component checks if the corresponding Modus 2.0 web component is registered:

```typescript
let _isModus2Mode: boolean | null = null;
function checkModus2Mode(): boolean {
  if (_isModus2Mode === null) {
    _isModus2Mode = typeof customElements !== 'undefined' && customElements.get('modus-wc-button') !== undefined;
  }
  return _isModus2Mode;
}
```

### Enabling Modus 2.0 Mode

In `main.ts`, set localStorage preference before app bootstrap:

```typescript
// Set to 'modus2' to use Modus 2.0 web components
localStorage.setItem('fabui-design-component-system', 'modus2');
```

Then call `defineCustomElements()` from `@trimble-oss/moduswebcomponents/loader` before Angular bootstraps.

## Component-Specific Notes

### Tooltip (`modus-wc-tooltip`)

The tooltip component requires special handling due to how web component slots work.

**Important**: When using tooltips with other Modus components inside, wrap the inner component in a `<span>`:

```html
<!-- Correct - wrap in span for proper slot handling -->
<modus-wc-tooltip text="Tooltip text" content="Tooltip text" position="top">
  <span><modus-wc-button>Hover me</modus-wc-button></span>
</modus-wc-tooltip>

<!-- Incorrect - may not work in Modus 2.0 mode -->
<modus-wc-tooltip text="Tooltip text" position="top">
  <modus-wc-button>Hover me</modus-wc-button>
</modus-wc-tooltip>
```

**Dual Attributes**: For tooltips, include both `text` (Modusy) and `content` (Modus 2.0) attributes:

- `text` - Used by Modusy Angular component
- `content` - Used by Modus 2.0 web component

### Chips (`modus-wc-chip`)

Variant naming differs between systems:

- Modusy: `variant="outlined"`
- Modus 2.0: `variant="outline"`

The component automatically maps `outlined` → `outline` when forwarding to the web component.

### Tabs (`modus-wc-tabs`)

The tabs component uses `requestAnimationFrame` to ensure proper timing when setting the `tabs` property on the web component.

Tab interface alignment:

```typescript
interface Tab {
  label: string;
  icon?: string;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  active?: boolean;
  customClass?: string;
  id?: string; // Optional in Modus 2.0
}
```

### Accordion/Collapse (`modus-wc-accordion`, `modus-wc-collapse`)

Border radius increased to `12px` to match Modus 2.0 styling.

## CSS Hiding Pattern

Components that need to hide their Angular template in Modus 2.0 mode use:

```typescript
@HostBinding('class.modus2-mode') get modus2Mode() { return this.isModus2Mode; }
```

```scss
:host(.modus2-mode) {
  > * {
    display: none !important;
  }
}
```

**Exception**: Tooltip uses `display: contents` instead to allow content to pass through to the web component's slot.

## Attribute Forwarding

Components forward their inputs to the host element as attributes for the web component:

```typescript
private forwardToWebComponent = effect(() => {
  if (this.isModus2Mode) {
    const el = this.hostElementRef.nativeElement;
    el.setAttribute('size', this.size());
    el.setAttribute('color', this.color());
    // ... other attributes
  }
});
```

## Components Updated for Modus 2.0 Integration

| Component    | Selector                | Notes                      |
| ------------ | ----------------------- | -------------------------- |
| Button       | `modus-wc-button`       | Full support               |
| Checkbox     | `modus-wc-checkbox`     | Full support               |
| Radio        | `modus-wc-radio`        | Full support               |
| Select       | `modus-wc-select`       | Full support               |
| Switch       | `modus-wc-switch`       | Full support               |
| Chip         | `modus-wc-chip`         | Variant mapping            |
| Tabs         | `modus-wc-tabs`         | Uses requestAnimationFrame |
| Modal        | `modus-wc-modal`        | Full support               |
| Icon         | `modus-wc-icon`         | Full support               |
| Tooltip      | `modus-wc-tooltip`      | Requires span wrapper      |
| Skeleton     | `modus-wc-skeleton`     | Full support               |
| Loader       | `modus-wc-loader`       | Full support               |
| Number Input | `modus-wc-number-input` | Full support               |
| Text Input   | `modus-wc-text-input`   | Full support               |
| Textarea     | `modus-wc-textarea`     | Full support               |
| Alert        | `modus-wc-alert`        | Full support               |
| Badge        | `modus-wc-badge`        | Full support               |
| Progress     | `modus-wc-progress-bar` | Full support               |
| Accordion    | `modus-wc-accordion`    | Full support               |
| Collapse     | `modus-wc-collapse`     | Full support               |

## Troubleshooting

### Component not rendering in Modus 2.0 mode

1. Verify `defineCustomElements()` is called before Angular bootstrap
2. Check localStorage has `fabui-design-component-system` set to `'modus2'`
3. Ensure the web component is registered: `customElements.get('modus-wc-<name>')`

### Tooltip not showing

1. Wrap inner components in a `<span>` element
2. Include both `text` and `content` attributes
3. Verify the trigger element is a direct child (not nested in other components)

### Styles look different between modes

This is expected - Modusy components have their own styling that approximates Modus 2.0. For pixel-perfect Modus 2.0 styling, use Modus 2.0 mode.

## Resources

- [Modus 2.0 Documentation](https://modus.trimble.com)
- [Modus 2.0 Storybook](https://trimble-oss.github.io/modus-wc-2.0/main/)
- [Modus Web Components Package](https://www.npmjs.com/package/@trimble-oss/moduswebcomponents)
