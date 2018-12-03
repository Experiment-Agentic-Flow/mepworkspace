import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { DrawingListModel } from '../drawing-list/drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';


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
  nameEdited = new EventEmitter<NameEditedEvent>();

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
      this.nameEdited.emit(new NameEditedEvent(this.drawing.id, this.drawing.name, this.originalDrawingName));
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

  thumbnailSelected() {
    this.previewDrawing.emit(this.drawing);
  }

  deleteDrawing() {
    this.drawingsFacade.deleteDrawing(this.drawing.id);
  } 
}

export class NameEditedEvent {
  constructor(public drawingId: string, public newName: string, public oldName: string) {}
}
