/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dxo-lookup',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxLookupTestDoubleComponent {
  @Input() value;
  @Input() width;
  @Input() grouped;
  @Input() dataSource;
  @Input() items;
  @Input() valueExpr;
  @Input() disabled;
  @Input() searchEnabled;
}
