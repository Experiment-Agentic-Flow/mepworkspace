/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-autocomplete',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxAutocompleteTestDoubleComponent {
  @Input() placeholder;
  @Input() dataSource;
  @Input() value;
  @Input() disabled;
}
