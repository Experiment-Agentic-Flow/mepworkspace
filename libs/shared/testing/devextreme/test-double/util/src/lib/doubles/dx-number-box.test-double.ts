/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-number-box',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxNumberBoxTestDoubleComponent {
  @Input() showSpinButtons;
  @Input() value;
  @Input() validationMessageMode;
  @Input() step;
  @Input() disabled;
  @Input() placeholder;
  @Input() alwaysShowClearButton;
}
