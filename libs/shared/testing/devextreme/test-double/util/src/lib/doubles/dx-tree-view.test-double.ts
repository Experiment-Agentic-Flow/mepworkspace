/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-tree-view',
  template: '',
  standalone: false,
})
export class DxTreeViewTestDoubleComponent {
  @Input() items;
  @Input() animationEnabled;
  @Input() searchValue;
  @Input() searchExpr;
  @Input() noDataText;
  @Input() focusStateEnabled;
  @Input() instance = {
    expandAll: () => {},
  };
}
