/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-tab-panel',
  template: '',
  standalone: false,
})
export class DxTabPanelTestDoubleComponent {
  @Input() dataSource;
  @Input() selectedIndex;
  @Input() loop;
  @Input() animationEnabled;
  @Input() swipeEnabled;
}
