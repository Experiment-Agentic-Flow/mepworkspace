/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { DefaultValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'dx-select-box',
  template: '',
  providers: [{ provide: NG_VALUE_ACCESSOR, useClass: DefaultValueAccessor, multi: true }],
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxSelectBoxTestDoubleComponent {
  @Input() value;
  @Input() width;
  @Input() grouped;
  @Input() dataSource;
  @Input() items;
  @Input() dropDownOptions;
  @Input() valueExpr;
  @Input() disabled;
  @Input() searchEnabled;
  @Input() readOnly;
  @Input() deferRendering;
  @Input() opened;
  @Input() placeholder;
  @Input() noDataText;
  @Input() searchMode;
  @Input() searchTimeout;
  @Input() minSearchLength;
  @Input() searchExpr;
  @Input() selectedItem;
  @Input() elementAttr;

  instance = {
    reset() {},
    close() {},
    element() {
      return undefined;
    },
  };
}
