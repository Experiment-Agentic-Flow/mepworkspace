/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';
import { DefaultValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
@Component({
  selector: 'dx-tag-box',
  template: '',
  providers: [{ provide: NG_VALUE_ACCESSOR, useClass: DefaultValueAccessor, multi: true }],
  standalone: false,
})
export class DxTagBoxTestDoubleComponent {
  @Input() dataSource;
  @Input() placeholder;
  @Input() searchEnabled;
  @Input() searchMode;
  @Input() searchExpr;
  @Input() searchTimeout;
  @Input() minSearchLength;
  @Input() multiline;
  @Input() showSelectionControls;
  @Input() showDropDownButton;
  @Input() value;
  @Input() noDataText;
  @Input() disabled;
}
