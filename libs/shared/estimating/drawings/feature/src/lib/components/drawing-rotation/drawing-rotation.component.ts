import { Component, Input, OnInit } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
@Component({
  selector: 'mep-drawing-rotation',
  templateUrl: './drawing-rotation.component.html',
  styleUrls: ['./drawing-rotation.component.scss'],
})
export class DrawingRotationComponent {
  @Input() activeDrawing: any;
  @Input() canRotate: boolean;
  @Input() stackVertical: boolean;

  constructor(private drawingsFacade: DrawingsFacade) {}

  onRotationChanged(rotation) {
    const newRotation = (this.activeDrawing.rotation + rotation) % 360;

    this.drawingsFacade.editDrawingRotation(this.activeDrawing.id, newRotation, this.activeDrawing.rotation);
  }
}
