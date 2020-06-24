/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({ selector: 'dxo-animation', template: '' })
export class DxoAnimationTestDoubleComponent {
  @Input() show;
  @Input() hide;
}
