# FAB UI - Modus WC 2.0 Color Migration Map

## Migration Strategy

Replace all Material Design-based color variables with proper Modus WC 2.0 variables.

## Color Mapping

### Grayscale Colors

| Old Variable      | New Modus WC 2.0 Variable  | Hex Value | Usage                |
| ----------------- | -------------------------- | --------- | -------------------- |
| `--modus-white`   | `--modus-wc-color-white`   | `#fff`    | White backgrounds    |
| `--modus-gray-0`  | `--modus-wc-color-gray-0`  | `#e0e1e9` | Lightest gray        |
| `--modus-gray-1`  | `--modus-wc-color-gray-1`  | `#cbcdd6` | Borders, dividers    |
| `--modus-gray-2`  | `--modus-wc-color-gray-2`  | `#b7b9c3` | Subtle borders       |
| `--modus-gray-3`  | `--modus-wc-color-gray-3`  | `#a3a6b1` | Disabled backgrounds |
| `--modus-gray-4`  | `--modus-wc-color-gray-4`  | `#90939f` | Disabled text        |
| `--modus-gray-5`  | `--modus-wc-color-gray-5`  | `#7d808d` | Secondary text       |
| `--modus-gray-6`  | `--modus-wc-color-gray-6`  | `#6a6e79` | Body text            |
| `--modus-gray-7`  | `--modus-wc-color-gray-7`  | `#585c65` | Strong text          |
| `--modus-gray-8`  | `--modus-wc-color-gray-8`  | `#464b52` | Headings             |
| `--modus-gray-9`  | `--modus-wc-color-gray-9`  | `#353a40` | Dark backgrounds     |
| `--modus-gray-10` | `--modus-wc-color-gray-10` | `#171c1e` | Darkest/Primary text |

### Blue Colors (Primary)

| Old Variable               | New Modus WC 2.0 Variable         | Hex Value | Usage                  |
| -------------------------- | --------------------------------- | --------- | ---------------------- |
| `--modus-blue-pale`        | `--modus-wc-color-blue-pale`      | `#dcedf9` | Light blue backgrounds |
| `--modus-blue-light`       | `--modus-wc-color-blue-light`     | `#217cbb` | Light blue accents     |
| `--modus-blue`             | `--modus-wc-color-highlight-blue` | `#019aeb` | Bright blue highlights |
| `--modus-primary`          | `--modus-wc-color-trimble-blue`   | `#0063a3` | Primary brand color    |
| `--modus-primary-light`    | `--modus-wc-color-blue-light`     | `#217cbb` | Light primary          |
| `--modus-primary-lightest` | `--modus-wc-color-blue-pale`      | `#dcedf9` | Lightest primary       |

### Green Colors (Success)

| Old Variable          | New Modus WC 2.0 Variable      | Hex Value | Usage          |
| --------------------- | ------------------------------ | --------- | -------------- |
| `--modus-green-light` | `--modus-wc-color-green-light` | `#4ea646` | Light green    |
| `--modus-green`       | `--modus-wc-color-green`       | `#1e8a44` | Success states |
| `--modus-success`     | `--modus-wc-color-green`       | `#1e8a44` | Success states |

### Yellow/Orange Colors (Warning)

| Old Variable           | New Modus WC 2.0 Variable       | Hex Value | Usage                  |
| ---------------------- | ------------------------------- | --------- | ---------------------- |
| `--modus-yellow-light` | `--modus-wc-color-yellow-light` | `#fec157` | Light yellow           |
| `--modus-yellow-dark`  | `--modus-wc-color-yellow-dark`  | `#e49325` | Dark yellow            |
| `--modus-orange-light` | `--modus-wc-color-yellow-pale`  | `#fff5e4` | Light orange/yellow bg |
| `--modus-orange`       | `--modus-wc-color-yellow`       | `#fbad26` | Warning states         |
| `--modus-warning`      | `--modus-wc-color-yellow`       | `#fbad26` | Warning states         |

### Red Colors (Danger/Error)

| Old Variable     | New Modus WC 2.0 Variable | Hex Value | Usage               |
| ---------------- | ------------------------- | --------- | ------------------- |
| `--modus-danger` | `--modus-wc-color-red`    | `#da212c` | Error/danger states |

### Semantic Colors (Preferred for most use cases)

| Old Variable        | New Modus WC 2.0 Variable    | Usage                             |
| ------------------- | ---------------------------- | --------------------------------- |
| `--modus-primary`   | `--modus-wc-color-primary`   | Primary actions, main brand color |
| `--modus-secondary` | `--modus-wc-color-secondary` | Secondary actions                 |
| `--modus-success`   | `--modus-wc-color-success`   | Success states, positive feedback |
| `--modus-warning`   | `--modus-wc-color-warning`   | Warning states, caution           |
| `--modus-danger`    | `--modus-wc-color-error`     | Error states, destructive actions |

### Base/Background Colors (Semantic - Theme-aware)

| Usage                 | Modus WC 2.0 Variable           | Description          |
| --------------------- | ------------------------------- | -------------------- |
| Page background       | `--modus-wc-color-base-page`    | Main page background |
| Card/Panel background | `--modus-wc-color-base-100`     | Elevated surfaces    |
| Border/Divider        | `--modus-wc-color-base-200`     | Borders, dividers    |
| Disabled state        | `--modus-wc-color-base-300`     | Disabled backgrounds |
| Primary text          | `--modus-wc-color-base-content` | Main text color      |

## Find & Replace Commands

### Search Pattern (Regex):

```
var\(--modus-([a-z-]+),\s*([#a-z0-9]+)\)
```

### Replacement Strategy:

1. Replace grayscale: `--modus-gray-X` → `--modus-wc-color-gray-X`
2. Replace primary: `--modus-primary` → `--modus-wc-color-trimble-blue` or `--modus-wc-color-primary`
3. Replace success: `--modus-success` or `--modus-green` → `--modus-wc-color-success` or `--modus-wc-color-green`
4. Replace warning: `--modus-warning` or `--modus-orange/yellow` → `--modus-wc-color-warning` or `--modus-wc-color-yellow`
5. Replace danger: `--modus-danger` → `--modus-wc-color-error` or `--modus-wc-color-red`

## Files to Update

1. `libs/fabui/sandbox/feature/src/lib/components/projects/projects.component.scss`
2. `libs/fabui/sandbox/feature/src/lib/components/project-details/project-details.component.scss`
3. Any layout components in `apps/fabui/src/app/layout/`
4. Any shared styles in `apps/fabui/src/styles.scss`

## Testing Checklist

After migration:

- [ ] Projects page renders correctly
- [ ] Project Details page renders correctly
- [ ] All stat cards have proper colors
- [ ] Status badges are readable
- [ ] Buttons have correct hover states
- [ ] Border colors are visible
- [ ] Text contrast is sufficient
- [ ] Dark mode support (if applicable)
