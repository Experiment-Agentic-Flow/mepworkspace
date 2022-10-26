import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
@Component({
  selector: 'mep-drawing-rotation',
  templateUrl: './drawing-rotation.component.html',
  styleUrls: ['./drawing-rotation.component.scss'],
})
export class DrawingRotationComponent implements OnInit {
  @Input() activeDrawing: any;
  @Input() canRotate: boolean;
  @Input() iconStyle: 'trimble' | 'fa' = 'fa';
  @Output() rotationChangedEvent = new EventEmitter<number>();
  @Input() stackVertical: boolean;
  constructor(private drawingsFacade: DrawingsFacade) {}

  ngOnInit() {}

  onRotationChanged(rotation) {
    const newRotation = (this.activeDrawing.rotation + rotation) % 360;

    this.drawingsFacade.editDrawingRotation(this.activeDrawing.id, newRotation, this.activeDrawing.rotation);
    this.rotationChangedEvent.emit(newRotation);
  }
}
