/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({ selector: 'dx-tooltip', template: '' })
export class DxTooltipTestDoubleComponent {
  @Input() target;
  @Input() hideEvent;
  @Input() showEvent;
  @Input() options;
  @Input() width;
  @Input() position;
  @Input() visible;
  @Input() closeOnOutsideClick;
}
