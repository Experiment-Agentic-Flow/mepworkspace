/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({ selector: 'dx-tag-box', template: '' })
export class DxTagBoxTestDoubleComponent {
  //   @Output() onClosed = new EventEmitter<any>();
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
