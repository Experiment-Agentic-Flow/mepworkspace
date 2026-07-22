/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-accordion',
  template: '',
  standalone: false,
})
export class DxAccordionTestDoubleComponent {
  @Input() dataSource;
  @Input() selectedItems: any[];
  @Input() selectedItem: any;
  @Input() collapsible: boolean;
  @Input() multiple: boolean;

  instance = {};
}
