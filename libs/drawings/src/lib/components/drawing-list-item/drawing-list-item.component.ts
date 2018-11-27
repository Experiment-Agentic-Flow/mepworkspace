import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';

@Component({
  selector: 'mep-drawings-list-item',
  templateUrl: './drawing-list-item.component.html',
  styleUrls: ['./drawing-list-item.component.scss']
})
export class DrawingListItemComponent {
  @Input()
  drawing: DrawingListModel;

  @Output()
  drawingUpdated: EventEmitter<DrawingListModel>;

  @Output()
  previewDrawing: EventEmitter<DrawingListModel> = new EventEmitter<DrawingListModel>();

  beginEdit(drawing: DrawingListModel) {}
  acceptEdit(drawing: DrawingListModel) {}
  cancelEdit(drawing: DrawingListModel) {}

  thumbnailSelected() {
    this.previewDrawing.emit(this.drawing);
  }
}
