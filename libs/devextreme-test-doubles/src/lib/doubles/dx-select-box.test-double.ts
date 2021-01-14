/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({ selector: 'dx-select-box', template: '' })
export class DxSelectBoxTestDoubleComponent {
  @Input() value;
  @Input() width;
  @Input() grouped;
  @Input() dataSource;
  @Input() items;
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

  instance = {
    reset() {},
    close() {},
    element() {
      return undefined;
    }
  };
}
