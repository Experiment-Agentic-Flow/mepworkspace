import { Component, Input, ContentChild, TemplateRef } from "@angular/core";


@Component({ selector: 'dx-popup',
  template: `<ng-template *ngIf="visible" [ngTemplateOutlet]="contentTemplateRef"></ng-template>` }
)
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
  @Input() contentTemplate = "content";
  @Input() elementAttr;

  @ContentChild(TemplateRef, /* TODO: add static flag */ {static: false}) contentTemplateRef: TemplateRef<any>;
}

@Component({ selector: 'dxo-position', template: '' })
export class DxoPositionTestDoubleComponent {
}
