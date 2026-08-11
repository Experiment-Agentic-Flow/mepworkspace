/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-button',
  template: '',
  host: { '(click)': 'clicked()' },
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxButtonTestDoubleComponent {
  @Input() useSubmitBehavior;
  @Input() text;
  @Input() disabled;
  @Input() validationGroup;
  @Output() onClick = new EventEmitter<any>();
  @Input() options;
  @Input() focusStateEnabled;

  clicked() {
    this.onClick.emit();
  }
}
