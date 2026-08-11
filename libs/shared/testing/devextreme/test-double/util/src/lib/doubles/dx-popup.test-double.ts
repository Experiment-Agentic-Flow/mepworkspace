/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  Component,
  ContentChildren,
  EventEmitter,
  Input,
  Output,
  QueryList,
  TemplateRef,
  forwardRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { DxPopupComponent } from 'devextreme-angular';

@Component({
  selector: 'dx-popup',
  template: `
    @if (visible) {
      @for (contentTemplateRef of contentTemplateRefs.toArray(); track contentTemplateRef) {
        <ng-template [ngTemplateOutlet]="contentTemplateRef"></ng-template>
      }
    }
    <ng-content></ng-content>
  `,
  providers: [
    {
      provide: DxPopupComponent,
      useExisting: forwardRef(() => DxPopupTestDoubleComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxPopupTestDoubleComponent {
  @Input() container: any;
  @Input() title: any;
  @Input() width;
  @Input() minWidth;
  @Input() maxWidth;
  @Input() height;
  @Input() maxHeight;
  @Input() minHeight;
  @Input() showTitle;
  @Input() visible;
  @Input() dragEnabled;
  @Input() hideOnOutsideClick;
  @Input() resizeEnabled;
  @Input() shading;
  @Input() showCloseButton;
  @Input() deferRendering;
  @Input() contentTemplate = 'content';
  @Input() fullScreen;
  @Input() wrapperAttr;
  @Output() onInitialized = new EventEmitter();
  @Output() onShown = new EventEmitter();
  @Output() onHiding = new EventEmitter();
  @Output() onContentReady = new EventEmitter();

  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

@Component({
  selector: 'dxo-position',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxoPositionTestDoubleComponent {
  @Input() of;
}
