import { Component, Input, HostListener, ChangeDetectionStrategy } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DrawingListModel } from './drawing-list.model';
import { confirm } from 'devextreme/ui/dialog';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Drawing } from '../../models/drawing-model';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss'],
})
export class DrawingListComponent {
  drawingsDataSource: DataSource;
  currentlyPreviewingDrawing: DrawingListModel;
  private currentlyEditingDrawing: DrawingListModel;
  private originalDrawingName: string;
  hasImageLoaded = false;

  constructor(private drawingsFacade: DrawingsFacade) {
  
  }

  @Input()
  set drawings(drawings: Drawing[]) {
    
    const drawingModels = drawings ? drawings.map((drawing, index) => new DrawingListModel(drawing, index)) : [];
    
    this.drawingsDataSource = new DataSource({
      store: new ArrayStore({
        data: drawingModels,
      }),
      sort: [
        { getter: "isConverting", desc: false },
        { getter: "uploadedDate", desc: true },
        { getter: "name", desc: true },
      ]
    });
  }

  public previewDrawing(drawingModel: DrawingListModel)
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

  deleteDrawing(drawingId: string) {
    const result = confirm('Are you sure want to delete the drawing?', 'Delete Drawing');
    result.then((dialogResult) => {
      if (dialogResult) {
        this.drawingsFacade.deleteDrawing(drawingId);
      }
    })
  }

  isEditing(drawing: DrawingListModel) {
    if(!this.currentlyEditingDrawing) { return false; }

    return drawing.id === this.currentlyEditingDrawing.id;
  }

  beginEdit(drawing: DrawingListModel) {
    if(!!this.currentlyEditingDrawing) { 
      this.cancelEdit(this.currentlyEditingDrawing);
    }

    this.currentlyEditingDrawing = drawing;
    this.originalDrawingName = drawing.name;
  }

  cancelEdit(drawing: DrawingListModel) {
    if(!this.currentlyEditingDrawing) { return; }
    
    this.currentlyEditingDrawing = null;
    drawing.name = this.originalDrawingName;
  }

  acceptEdit(drawing: DrawingListModel) {
    if(!this.currentlyEditingDrawing) { return; }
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
        break;
      case 'Escape':
        this.cancelEdit(this.currentlyEditingDrawing);
        break;
    }

    return true; 
  }

  @HostListener('document:mouseup', ["$event.target.attributes.getNamedItem('data-save')"])
  handleMouseup(save: Attr) {
    if(!save || save.value !== 'false') {
      this.acceptEdit(this.currentlyEditingDrawing);
    }

    return true;
  }
}


