/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({ selector: 'dx-accordion', template: '' })
export class DxAccordionTestDoubleComponent {
  @Input() dataSource;
  @Input() selectedItems: any[];
  @Input() collapsible: boolean;

  instance = {};
}
