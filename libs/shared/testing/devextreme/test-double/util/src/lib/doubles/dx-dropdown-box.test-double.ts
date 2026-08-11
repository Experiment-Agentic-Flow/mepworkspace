/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-drop-down-box',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxDropDownBoxTestDoubleComponent {
  @Input() placeholder;
  @Input() dataSource;
}

@Component({
  selector: 'dx-drop-down-button',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxDropDownButtonTestDoubleComponent {
  @Input() selectedItem;
  @Input() items;
  @Input() keyExpr;
  @Input() displayExpr;
  @Input() splitButton;
  @Input() useSelectMode;
  @Input() itemTemplate;
  @Input() onSelectionChanged;
  @Input() selectedItemKey;
  @Input() disabled;
  @Input() text;
}
