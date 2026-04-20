# Fabui Modal

Standalone modal component built on the native dialog element.

## Usage

```html
<fabui-modal
  [open]="isOpen"
  (openChange)="isOpen = $event"
  [horizontalPosition]="'center'"
  [verticalPosition]="'center'"
>
  <div fabui-modal-title>Dialog title</div>

  <p>Body content goes here.</p>

  <div fabui-modal-actions>
    <button type="button" (click)="isOpen = false">Close</button>
  </div>
</fabui-modal>
```

## Inputs

- `open`: Controls whether the dialog is open.
- `mode`: `modal` or `non-modal`.
- `closeOnBackdrop`: Close when clicking the backdrop.
- `closeOnEsc`: Close when pressing Escape.
- `returnValue`: Value to emit on close.
- `ariaLabel`: Optional accessible label for the dialog.
- `showClose`: Toggle the close button.
- `horizontalPosition`: `left` | `center` | `right` (default: `center`).
- `verticalPosition`: `bottom` | `center` | `top` (default: `center`).
- `fullscreen`: When true, the surface fills the viewport (default: `false`).

## Outputs

- `opened`: Emits when the dialog opens.
- `closed`: Emits the dialog return value on close.
- `canceled`: Emits when Escape is pressed and closing is allowed.
- `backdropClick`: Emits when the backdrop is clicked.
- `openChange`: Emits the open state when it changes.
