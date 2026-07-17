/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-autocomplete',
  template: '',
  standalone: false,
})
export class DxAutocompleteTestDoubleComponent {
  @Input() placeholder;
  @Input() dataSource;
  @Input() value;
  @Input() disabled;
}
