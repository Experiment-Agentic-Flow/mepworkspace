/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dx-scroll-view',
  template: '<ng-content></ng-content>',
  standalone: false,
})
export class DxScrollViewTestDoubleComponent {
  @Input() useNative;
  @Input() height;
  @Input() scrollByContent;
  @Input() scrollByThumb;
  @Input() showScrollbar;
}
