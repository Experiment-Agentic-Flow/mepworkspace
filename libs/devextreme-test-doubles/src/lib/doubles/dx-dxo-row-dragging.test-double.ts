import { Component, Input } from "@angular/core";

@Component({ selector: 'dxo-row-dragging', template: '' })
export class DxDxoRowDraggingTestDoubleComponent {
  @Input() allowReordering;
  @Input() showDragIcons;
  @Input() onDragChange;
  @Input() onReorder;
}
