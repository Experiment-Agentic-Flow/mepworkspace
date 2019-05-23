import { Component, Input } from "@angular/core";


@Component({ selector: 'dx-popup', template: '' })
export class DxPopupTestDoubleComponent {
  @Input() title: any;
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
  @Input() deferRendering;
}

@Component({ selector: 'dxo-position', template: '' })
export class DxoPositionTestDoubleComponent {
}