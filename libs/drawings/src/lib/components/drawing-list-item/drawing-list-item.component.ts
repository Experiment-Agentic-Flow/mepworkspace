import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';

@Component({
  selector: 'mep-drawings-list-item',
  templateUrl: './drawing-list-item.component.html',
  styleUrls: ['./drawing-list-item.component.scss']
})
export class DrawingListItemComponent {
  private originalDrawingName: string;

  @Input() drawing: DrawingListModel;

  @Input() isEditing: boolean;

  @Output() previewDrawing = new EventEmitter<DrawingListModel>(); 
  @Output() beginEditClick = new EventEmitter<DrawingListModel>(); 
  @Output() cancelEditClick = new EventEmitter<DrawingListModel>(); 
  @Output() acceptEditClick = new EventEmitter<DrawingListModel>(); 

  constructor(private drawingsFacade: DrawingsFacade) {}

  thumbnailSelected() {
    console.log("preview clicked");
    this.previewDrawing.emit(this.drawing);
  }
}
