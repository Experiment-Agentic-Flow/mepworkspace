import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';


@Component({
  selector: 'mep-drawings-list-item',
  templateUrl: './drawing-list-item.component.html',
  styleUrls: ['./drawing-list-item.component.scss']
})
export class DrawingListItemComponent {

  constructor(private drawingsFacade: DrawingsFacade) { }
  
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

  deleteDrawing() {
    this.drawingsFacade.deleteDrawing(this.drawing.id);
  }
  
}
