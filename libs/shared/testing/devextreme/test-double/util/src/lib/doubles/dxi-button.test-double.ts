/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'dxi-button',
  template: '',
  host: { '(click)': 'clicked()' },
  standalone: false,
})
export class DxiButtonTestDoubleComponent {
  @Input() useSubmitBehavior;
  @Input() text;
  @Input() disabled;
  @Output() onClick = new EventEmitter<any>();
  @Input() options;

  clicked() {
    this.onClick.emit();
  }
}
