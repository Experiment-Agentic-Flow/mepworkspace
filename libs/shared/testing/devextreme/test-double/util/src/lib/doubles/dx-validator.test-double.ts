/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-validator',
  template: '',
  standalone: false,
})
export class DxValidatorTestDoubleComponent {
  @Input() validationGroup;
}
