# FabuiModusWcModal

Thin Angular wrapper around `modus-wc-modal` that provides a declarative
`visible` input, imperative `show()` / `hide()` / `toggle()` methods, and
structured close results.

## Import

```ts
import { FabuiModusWcModal } from '@hcworkspace/fabui/shared/common/ui';
```

## Declarative usage

```html
<fabui-modus-wc-modal [visible]="open()" (modalClose)="open.set(false)" (modalResult)="handleResult($event)">
  <div slot="header">Title</div>
  <div slot="content">Body</div>
  <div slot="footer">
    <button (click)="open.set(false)">Close</button>
  </div>
</fabui-modus-wc-modal>
```

Always handle `modalClose` when using `visible` so the signal stays in sync
with close actions from the dialog (X button, ESC, or backdrop click).

## Imperative usage

```html
<fabui-modus-wc-modal #modal (modalResult)="handleResult($event)">
  <div slot="header">Confirm</div>
  <div slot="content">Are you sure?</div>
  <div slot="footer">
    <button (click)="modal.cancel({ reason: 'user' })">Cancel</button>
    <button (click)="modal.confirm({ accepted: true })">Confirm</button>
  </div>
</fabui-modus-wc-modal>

<button (click)="modal.show()">Open</button>
```

## Results

`modalResult` emits a structured payload whenever the dialog closes:

```ts
type ModalResult = {
  action: 'confirm' | 'cancel' | 'close';
  data?: unknown;
};
```

`modalClose` always emits on close as well, regardless of close source.

## Stacked modals

When multiple modals are open, scroll lock is reference-counted. Closing the
top modal keeps the body locked until the last modal closes.

## Styling

Use the `customClass` input to scope style overrides and target the inner
dialog markup with `::ng-deep` from a consuming component or global stylesheet.
See `fabui-modus-wc-modal.component.scss` for an example snippet.
