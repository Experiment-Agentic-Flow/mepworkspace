import { Component, Input, TemplateRef, ContentChildren, QueryList, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'dx-popup',
  template: `
    <ng-container *ngIf="visible">
      <ng-template *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()" [ngTemplateOutlet]="contentTemplateRef"></ng-template>
    </ng-container>
  `
})
export class DxPopupTestDoubleComponent {
  @Input() title: any;
  @Input() width;
  @Input() height;
  @Input() showTitle;
  @Input() visible;
  @Input() dragEnabled;
  @Input() closeOnOutsideClick;
  @Input() resizeEnabled;
  @Input() shading;
  @Input() showCloseButton;
  @Input() deferRendering;
  @Input() contentTemplate = 'content';
  @Input() elementAttr;
  @Input() fullScreen;
  @Output() onInitialized = new EventEmitter();

  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

@Component({ selector: 'dxo-position', template: '' })
export class DxoPositionTestDoubleComponent {}
