/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-tree-view',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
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
