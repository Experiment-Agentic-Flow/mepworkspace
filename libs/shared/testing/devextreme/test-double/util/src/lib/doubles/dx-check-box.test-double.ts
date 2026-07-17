/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-check-box',
  template: '',
  standalone: false,
})
export class DxCheckBoxTestDoubleComponent {
  @Input() value;
  @Input() elementAttr;
  @Input() disabled;
  @Input() text;
  @Input() height;
}
