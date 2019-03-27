import { Component, Input } from "@angular/core";

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-popup', template: '' })
export class DxPopupTestDoubleComponent {
  @Input() width;
  @Input() height;
  @Input() showTitle;
  @Input() visible;
  @Input() dragEnabled;
  @Input() closeOnOutsideClick;
  @Input() closeOnBackButton;
  @Input() resizeEnabled;
  @Input() shading;
  @Input() showCloseButton;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dxo-position', template: '' })
export class DxoPositionTestDoubleComponent {
}