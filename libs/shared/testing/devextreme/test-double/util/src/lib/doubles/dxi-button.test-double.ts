/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dxi-button',
  template: '',
  host: { '(click)': 'clicked()' },
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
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
