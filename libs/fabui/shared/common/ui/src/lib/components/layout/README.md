# `fabui-layout`

A reusable, dumb flex layout component for FAB-UI applications. Provides a slot-based flexbox structure via content projection with a signal-based API. No visual styling — layout engine only.

**Jira:** FAB-242 | **Selector:** `fabui-layout` | **Import:** `@hcworkspace/fabui/shared/common/ui`

---

## Slots

Content is projected using attribute selectors. All slots are optional — missing slots are hidden automatically.

| Attribute      | Description                          |
| -------------- | ------------------------------------ |
| `fabuiHeader`  | Top area (fixed by default)          |
| `fabuiLeft`    | Left area (fixed by default)         |
| `fabuiContent` | Main area (grows to fill by default) |
| `fabuiRight`   | Right area (fixed by default)        |
| `fabuiFooter`  | Bottom area (fixed by default)       |

```html
<fabui-layout>
  <div fabuiHeader>Header</div>
  <div fabuiLeft>Sidebar</div>
  <div fabuiContent>Main</div>
  <div fabuiRight>Details</div>
  <div fabuiFooter>Footer</div>
</fabui-layout>
```

---

## API

### Inputs

| Input           | Type                                                  | Default     | Description                                     |
| --------------- | ----------------------------------------------------- | ----------- | ----------------------------------------------- |
| `direction`     | `'row' \| 'column'`                                   | `'column'`  | Flex direction of the layout container          |
| `layout`        | `LayoutShorthand \| undefined`                        | `undefined` | Shorthand preset — sets direction automatically |
| `fill`          | `LayoutSlot \| undefined`                             | `undefined` | Slot that receives `flex-grow: 1`               |
| `equal`         | `boolean`                                             | `false`     | All slots receive `flex-grow: 1`                |
| `headerConfig`  | `LayoutItemConfig`                                    | `{}`        | Per-slot flex overrides for `fabuiHeader`       |
| `footerConfig`  | `LayoutItemConfig`                                    | `{}`        | Per-slot flex overrides for `fabuiFooter`       |
| `leftConfig`    | `LayoutItemConfig`                                    | `{}`        | Per-slot flex overrides for `fabuiLeft`         |
| `rightConfig`   | `LayoutItemConfig`                                    | `{}`        | Per-slot flex overrides for `fabuiRight`        |
| `contentConfig` | `LayoutItemConfig`                                    | `{}`        | Per-slot flex overrides for `fabuiContent`      |
| `responsive`    | `Partial<Record<Breakpoint, LayoutResponsiveConfig>>` | `{}`        | Responsive overrides per breakpoint             |

### Outputs

| Output         | Type   | Description                                           |
| -------------- | ------ | ----------------------------------------------------- |
| `layoutChange` | `void` | Observability hook — emitted when layout recalculates |

---

## Types

```typescript
type LayoutItemConfig = {
  flexGrow?: number; // default: slot-specific (see Defaults)
  flexShrink?: number;
  flexBasis?: string; // e.g. 'auto', '200px', '30%'
  minWidth?: string;
  maxWidth?: string;
  minHeight?: string;
  maxHeight?: string;
};

type LayoutSlot = 'header' | 'footer' | 'left' | 'right' | 'content';

type LayoutShorthand =
  | 'header-content-footer'
  | 'left-content-right'
  | 'header-content-footer-right'
  | 'header-left-content-right-footer';

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl';

type LayoutResponsiveConfig = {
  direction?: 'row' | 'column';
  layout?: LayoutShorthand;
  fill?: LayoutSlot;
  equal?: boolean;
  configs?: Partial<Record<LayoutSlot, LayoutItemConfig>>;
};
```

---

## Default Slot Config

Applied automatically when no explicit config is provided:

| Slot      | `flex-grow` | `flex-shrink` | `flex-basis` |
| --------- | ----------- | ------------- | ------------ |
| `header`  | `0`         | `0`           | —            |
| `footer`  | `0`         | `0`           | —            |
| `left`    | `0`         | `0`           | —            |
| `right`   | `0`         | `0`           | —            |
| `content` | `1`         | `1`           | `auto`       |

---

## Priority Order

Config values are resolved in this order (highest wins):

1. **Responsive slot config** (`responsive[bp].configs[slot]`)
2. **Explicit per-slot config** (`headerConfig`, `contentConfig`, …)
3. **Shorthand helpers** (`fill`, `equal`)
4. **Default config** (see table above)

---

## Shorthand Layouts

The `layout` input maps common patterns to a direction automatically:

| Value                                | Direction |
| ------------------------------------ | --------- |
| `'header-content-footer'`            | `column`  |
| `'left-content-right'`               | `row`     |
| `'header-content-footer-right'`      | `row`     |
| `'header-left-content-right-footer'` | `row`     |

```html
<fabui-layout layout="header-content-footer">
  <div fabuiHeader>Header</div>
  <div fabuiContent>Content</div>
  <div fabuiFooter>Footer</div>
</fabui-layout>
```

---

## Breakpoints

Used by the `responsive` input (backed by Angular CDK `BreakpointObserver`):

| Key  | Media Query                                     |
| ---- | ----------------------------------------------- |
| `sm` | `(max-width: 599.98px)`                         |
| `md` | `(min-width: 600px) and (max-width: 959.98px)`  |
| `lg` | `(min-width: 960px) and (max-width: 1279.98px)` |
| `xl` | `(min-width: 1280px)`                           |

When multiple breakpoints match, `xl` takes priority over `lg` over `md` over `sm`.

---

## Usage Examples

### Vertical — Header / Content / Footer

```html
<fabui-layout direction="column">
  <header fabuiHeader>Top bar</header>
  <main fabuiContent>Body</main>
  <footer fabuiFooter>Status bar</footer>
</fabui-layout>
```

### Horizontal — Left / Content / Right

```html
<fabui-layout
  direction="row"
  [leftConfig]="{ flexBasis: '200px', flexGrow: 0 }"
  [rightConfig]="{ flexBasis: '180px', flexGrow: 0 }"
>
  <nav fabuiLeft>Sidebar</nav>
  <main fabuiContent>Main area</main>
  <aside fabuiRight>Details</aside>
</fabui-layout>
```

### Nested — Right sidebar spanning full height

Complex layouts are built by **nesting** `fabui-layout` instances rather than adding internal complexity.

```html
<!-- Outer: row — places right sidebar alongside the rest -->
<fabui-layout direction="row" [rightConfig]="{ flexBasis: '240px', flexGrow: 0 }">
  <!-- Inner: column — header / content / footer stacked vertically -->
  <fabui-layout fabuiContent direction="column">
    <div fabuiHeader>Toolbar</div>
    <div fabuiContent>Main content</div>
    <div fabuiFooter>Status bar</div>
  </fabui-layout>

  <aside fabuiRight>Right panel</aside>
</fabui-layout>
```

### Fill shorthand

Make a specific slot grow to fill available space:

```html
<fabui-layout direction="row" fill="left">
  <div fabuiLeft>This grows</div>
  <div fabuiRight>Fixed</div>
</fabui-layout>
```

### Equal distribution

All slots share space equally:

```html
<fabui-layout direction="row" [equal]="true">
  <div fabuiLeft>1/3</div>
  <div fabuiContent>1/3</div>
  <div fabuiRight>1/3</div>
</fabui-layout>
```

### Responsive layout

Switch from a sidebar layout on large screens to a stacked layout on small screens:

```html
<fabui-layout
  direction="row"
  [responsive]="{
    sm: { direction: 'column', layout: 'header-content-footer' },
    lg: { direction: 'row',    layout: 'left-content-right' }
  }"
>
  <nav fabuiLeft>Sidebar</nav>
  <main fabuiContent>Content</main>
</fabui-layout>
```

---

## Styling Constraints

`fabui-layout` is a **layout-only** component. Only these CSS properties are ever applied:

- `display: flex`
- `flex-direction`
- `flex-grow`, `flex-shrink`, `flex-basis`
- `min-width`, `max-width`, `min-height`, `max-height`

Spacing, colors, borders, and typography are the consumer's responsibility.

---

## Nesting Guidelines

- Prefer **nesting** over configuring a single layout for complex UIs.
- A nested `fabui-layout` placed in a slot (e.g. `fabuiContent`) will itself be a flex item — size it with the parent slot's config.
- Keep each `fabui-layout` responsible for a single axis (`row` or `column`).
- Avoid more than 3 levels of nesting; beyond that, consider dedicated layout components.
