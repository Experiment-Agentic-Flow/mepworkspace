/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-popover',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxPopoverTestDoubleComponent {
  @Input() width;
  @Input() target;
  @Input() position;
  @Input() visible;
  @Input() hideOnOutsideClick;
  @Input() wrapperAttr;
  @Input() showTitle;
}
