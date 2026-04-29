# Fabui Panel

Standalone resizable panel component built on DevExtreme `dx-resizable`.

## Usage

```html
<fabui-panel
  [open]="isOpen"
  [position]="'right'"
  [dock]="'parent'"
  [size]="panelSize"
  [minSize]="300"
  [maxSize]="1200"
  (opened)="onOpened()"
  (closed)="onClosed()"
  (resizing)="onResizing($event)"
  (resized)="onResized($event)"
>
  <div panel-header>Panel title</div>

  <div panel-body>
    Panel body content
  </div>

  <div panel-footer>
    Panel footer content
  </div>
</fabui-panel>
```

## Inputs

- `open`: Controls whether the panel is visible.
- `position`: `top` | `right` | `bottom` | `left` (default: `right`).
- `dock`: `viewport` | `parent` (default: `viewport`).
- `size`: Main axis panel size in pixels (default: `300`).
- `minSize`: Minimum allowed size in pixels (default: `150`).
- `maxSize`: Maximum allowed size in pixels (default: `800`).
- `overrideStyles`: Optional class names appended to the internal resizable element.

## Outputs

- `opened`: Emits when `open` transitions from `false` to `true`.
- `closed`: Emits when `open` transitions from `true` to `false`.
- `resizing`: Emits live resize updates as `{ size: number }`.
- `resized`: Emits final resize value as `{ size: number }` when resizing ends.

## Content Slots

- `[panel-header]`: Header content area.
- `[panel-body]`: Main panel content area.
- `[panel-footer]`: Footer content area.
