/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-list',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxListTestDoubleComponent {
  @Input() formData;
  @Input() items;
  @Input() itemTemplate;
  @Input() labelLocation;
  @Input() selectionMode;
  @Input() noDataText;
  @Input() focusStateEnabled;
  @Input() activeStateEnabled;
  @Input() visible;
  @Input() dataSource: any;
  @Input() selectedItemKeys;
  @Input() showSelectionControls;
  @Input() allowItemReordering: boolean;
  @Input() allowItemDeleting: boolean;
  @Input() searchEnabled: boolean;
  @Input() searchExpr: string;
  @Input() hoverStateEnabled: boolean;
  @Input() pageLoadMode: string;
  @Input() searchMode;
  @Input() searchValue;
  @Input() height;
}
