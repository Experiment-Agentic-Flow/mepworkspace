# Fabui Toolbar

Standalone toolbar component that renders icon tools using Modus button web components.

## Usage

```html
<fabui-toolbar
  [orientation]="'vertical'"
  [dock]="'host'"
  [positionX]="'center'"
  [positionY]="'top'"
  [fullHeight]="true"
  [buttonSize]="'sm'"
  [buttonColor]="'tertiary'"
  [buttonHasBackground]="false"
  [showActiveState]="true"
  [tools]="['bill-of-materials', 'refresh', 'close']"
  [activeTool]="activeToolId"
  (toolSelected)="onToolSelected($event)"
></fabui-toolbar>
```

## Inputs

- `orientation`: `horizontal` | `vertical` (default: `horizontal`).
- `dock`: `viewport` | `host` (default: `host`).
- `positionX`: `start` | `center` | `end` (default: `start`).
- `positionY`: `top` | `center` | `bottom` (default: `top`).
- `fullWidth`: Expands toolbar host width to available space (default: `false`).
- `fullHeight`: Expands toolbar host height to available space (default: `false`).
- `tools`: Ordered list of tool ids to render. Duplicate ids are de-duplicated.
- `buttonSize`: `sm` | `md` | `lg` (default: `sm`).
- `buttonColor`: Inactive button color: `primary` | `secondary` | `tertiary` | `success` | `warning` | `danger` (default: `tertiary`).
- `buttonHasBackground`: Uses `filled` variant when `true`; otherwise `borderless` (default: `false`).
- `showActiveState`: Enables active button styling (default: `false`).
- `activeTool`: Controlled active tool id. Pass `null` for no active tool. Leave `undefined` to use internal click-based selection.

## Outputs

- `toolSelected`: Emits `{ id: ToolbarToolId }` when a tool button is clicked.

## Available Tool Ids

- `zoom-in`
- `zoom-out`
- `pan`
- `select`
- `delete`
- `refresh`
- `close`
- `detach`
- `attach`
- `bill-of-materials`
