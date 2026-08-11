/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-validator',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxValidatorTestDoubleComponent {
  @Input() validationGroup;
}
