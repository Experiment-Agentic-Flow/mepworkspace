/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dxo-animation',
  template: '',
  standalone: false,
})
export class DxoAnimationTestDoubleComponent {
  @Input() show;
  @Input() hide;
}
