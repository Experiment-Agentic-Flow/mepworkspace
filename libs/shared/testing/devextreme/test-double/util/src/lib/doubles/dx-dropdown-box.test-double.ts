/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-dx-drop-down-box', template: '',
  standalone: false
})
export class DxDropDownBoxTestDoubleComponent {
  @Input() placeholder;
  @Input() dataSource;
}

@Component({
    selector: 'dx-drop-down-button', template: '',
    standalone: false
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
