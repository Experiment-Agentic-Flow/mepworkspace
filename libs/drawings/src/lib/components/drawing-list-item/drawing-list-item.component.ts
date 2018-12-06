import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { confirm}  from 'devextreme/ui/dialog';

@Component({
  selector: 'mep-drawings-list-item',
  templateUrl: './drawing-list-item.component.html',
  styleUrls: ['./drawing-list-item.component.scss']
})
export class DrawingListItemComponent {

  constructor(private drawingsFacade: DrawingsFacade) { }
  
  private originalDrawingName: string;

  @Input()
  drawing: DrawingListModel;

  @Output()
  previewDrawing: EventEmitter<DrawingListModel> = new EventEmitter<DrawingListModel>();  

  beginEdit() {
    this.drawing.isEditing = true;
    this.originalDrawingName = this.drawing.name;
  }

  acceptEdit() {
    if(!this.drawing.isEditing) { return }

    this.drawing.isEditing = false;
    this.drawing.name = this.drawing.name.trim();

    if(this.originalDrawingName !== this.drawing.name) {
      this.drawingsFacade.editDrawingName(this.drawing.id, this.drawing.name, this.originalDrawingName);
    }
  }

  cancelEdit() {
    if(!this.drawing.isEditing) { return }

    this.drawing.isEditing = false;
    this.drawing.name = this.originalDrawingName;
  }

  @HostListener('document:keyup', ['$event.key'])
  handleKeyup(key: string) {
    switch(key) {
      case 'Enter': 
        this.acceptEdit();
        return;
      case 'Escape':
        this.cancelEdit();
        return;
    }
  }

  deleteDrawing() {
    const result = confirm('Are you sure want to delete the drawing', 'Delete Drawing');
    result.then((dialogResult) => {
      if (dialogResult) {
        this.drawingsFacade.deleteDrawing(this.drawing.id);
      }
    })
  } 
}
