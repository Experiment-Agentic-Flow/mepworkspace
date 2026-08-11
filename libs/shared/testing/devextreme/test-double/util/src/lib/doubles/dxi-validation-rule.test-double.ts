/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dxi-validation-rule',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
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
