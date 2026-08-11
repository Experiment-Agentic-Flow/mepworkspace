/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dxo-data-grid-row-dragging',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DxDxoRowDraggingTestDoubleComponent {
  @Input() allowReordering;
  @Input() showDragIcons;
  @Input() dropFeedbackMode;
  @Input() onDragChange;
  @Input() onDragEnd;
  @Input() onAdd;
  @Input() onReorder;
}
