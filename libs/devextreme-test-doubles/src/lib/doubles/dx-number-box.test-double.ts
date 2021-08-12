/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-number-box',
  template: ''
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
