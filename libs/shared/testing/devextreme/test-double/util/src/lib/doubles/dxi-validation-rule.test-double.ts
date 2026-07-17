/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dxi-validation-rule',
  template: '',
  standalone: false,
})
export class DxiValidationRuleTestDoubleComponent {
  @Input() type;
  @Input() message;
  @Input() ignoreEmptyValue;
  @Input() reevaluate;
  @Input() validationCallback;
  @Input() max;
  @Input() min;
}
