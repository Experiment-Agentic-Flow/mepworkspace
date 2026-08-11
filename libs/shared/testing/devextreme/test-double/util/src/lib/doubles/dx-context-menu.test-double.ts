/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-context-menu',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxContextMenuDoubleComponent {
  @Output() onShowing = new EventEmitter<any>();
  @Output() onItemClick = new EventEmitter<any>();
  @Input() elementAttr: any;
  @Input() dataSource: any;
  @Input() width: any;
  @Input() dxTemplateOf: any;
  @Input() position: any;
  @Input() target: any;
  @Input() focusStateEnabled?: boolean;
}
