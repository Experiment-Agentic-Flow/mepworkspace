/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-tree-list',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxTreeListTestDoubleComponent {
  @Input() dataSource;
  @Input() showRowLines;
  @Input() showBorders;
  @Input() onDragChange;
  @Input() noDataText;
  @Input() showColumnHeaders;
  @Input() selectedRowKeys;
  @Input() expandedRowKeys;
  @Input() disabled;

  instance = {
    getDataSource() {
      return { load() {} };
    },
    getVisibleRows() {
      return [{ row: { rowIndex: null }, rowIndex: null }];
    },
  };
}
