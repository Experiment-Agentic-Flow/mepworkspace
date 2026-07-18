/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-popover',
  template: '',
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
