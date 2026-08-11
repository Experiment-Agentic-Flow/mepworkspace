/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-accordion',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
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
