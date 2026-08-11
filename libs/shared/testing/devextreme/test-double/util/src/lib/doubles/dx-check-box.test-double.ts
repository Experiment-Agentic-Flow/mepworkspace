/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-check-box',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxCheckBoxTestDoubleComponent {
  @Input() value;
  @Input() elementAttr;
  @Input() disabled;
  @Input() text;
  @Input() height;
}
