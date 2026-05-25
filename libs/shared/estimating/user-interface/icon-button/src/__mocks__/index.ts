import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'mep-icon-button',
  template: '',
})
export class IconButtonComponent {
  readonly style = input('secondary-ghost');
  readonly size = input<32>(32);
  readonly selected = input(false);
  readonly icon = input<{ svgSrc: string }>();
  readonly isDisabled = input(false);
  readonly dataTestId = input('');
  readonly dataProductId = input<string>();

  readonly buttonEl = signal(document.createElement('button'));
}
