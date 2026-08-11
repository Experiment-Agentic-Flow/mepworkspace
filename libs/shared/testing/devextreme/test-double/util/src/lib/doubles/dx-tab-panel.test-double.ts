/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-tab-panel',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxTabPanelTestDoubleComponent {
  @Input() dataSource;
  @Input() selectedIndex;
  @Input() loop;
  @Input() animationEnabled;
  @Input() swipeEnabled;
}
