/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input } from '@angular/core';

@Component({
  selector: 'dxo-data-grid-row-dragging',
  template: '',
  standalone: false,
})
export class DxDxoRowDraggingTestDoubleComponent {
  @Input() allowReordering;
  @Input() showDragIcons;
  @Input() onDragChange;
  @Input() onDragEnd;
  @Input() onAdd;
  @Input() onReorder;
}
