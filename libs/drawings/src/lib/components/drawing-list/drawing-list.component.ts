import { Component, Input, Output, EventEmitter, OnInit, HostListener } from '@angular/core';
import { DrawingListModel } from './drawing-list.model';
import { confirm } from 'devextreme/ui/dialog';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Drawing } from '../../models/drawing-model';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent {
  constructor(private drawingsFacade: DrawingsFacade) {}

  drawingListModels: DrawingListModel[];
  currentlyPreviewingDrawing: DrawingListModel;
  private currentlyEditingDrawing: DrawingListModel;
  private originalDrawingName: string;
  
  hasImageLoaded = false;

  @Input()
  set drawings(drawings: Drawing[]) {
    this.drawingListModels = drawings.map((drawing,index) => new DrawingListModel(drawing, index));
  }

  public onPreviewDrawing(drawingModel: DrawingListModel)
  {
    this.currentlyPreviewingDrawing = drawingModel;
  }

  public imagePopupHidden()
  {
    this.hasImageLoaded = false;
    this.currentlyPreviewingDrawing = null;
  }

  public imageLoad() {
    this.hasImageLoaded = true;
  }

  onDeleteDrawing(drawingId: string) {
    const result = confirm('Are you sure want to delete the drawing', 'Delete Drawing');
    result.then((dialogResult) => {
      if (dialogResult) {
        this.drawingsFacade.deleteDrawing(drawingId);
      }
    })
  }

  isEditing(drawing: DrawingListModel) {
    return drawing === this.currentlyEditingDrawing;
  }

  beginEdit(drawing: DrawingListModel) {
    if(!!this.currentlyEditingDrawing) { this.cancelEdit(this.currentlyEditingDrawing); }

    this.currentlyEditingDrawing = drawing;
    this.originalDrawingName = drawing.name;
  }

  cancelEdit(drawing: DrawingListModel) {
    this.currentlyEditingDrawing = null;
    drawing.name = this.originalDrawingName;
  }

  acceptEdit(drawing: DrawingListModel) {
    this.currentlyEditingDrawing = null;

    if(this.originalDrawingName.trim() !== drawing.name.trim()) {
      this.drawingsFacade.editDrawingName(drawing.id, drawing.name, this.originalDrawingName);
    }
  }

  @HostListener('document:keyup', ['$event.key'])
  handleKeyup(key: string) {
    switch(key) {
      case 'Enter': 
        this.acceptEdit(this.currentlyEditingDrawing);
        return;
      case 'Escape':
        this.cancelEdit(this.currentlyEditingDrawing);
        return;
    }
  }
}


