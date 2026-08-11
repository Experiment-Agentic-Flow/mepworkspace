/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dx-scroll-view',
  template: '<ng-content></ng-content>',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxScrollViewTestDoubleComponent {
  @Input() useNative;
  @Input() height;
  @Input() scrollByContent;
  @Input() scrollByThumb;
  @Input() showScrollbar;
}
