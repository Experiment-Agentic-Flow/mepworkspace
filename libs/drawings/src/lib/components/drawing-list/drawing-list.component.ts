import { Component, Input, HostListener, ChangeDetectionStrategy } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DrawingListModel } from './drawing-list.model';
import { confirm } from 'devextreme/ui/dialog';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Drawing } from '../../models/drawing-model';
import { log } from 'util';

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

  constructor(private drawingsFacade: DrawingsFacade) { }

  @Input()
  set drawings(drawings: Drawing[]) {

    drawings.forEach((x)=> console.dir(x))
    this.drawingsDataSource = new DataSource({
      store: new ArrayStore({
        data: drawings.map(d => new DrawingListModel(d)),
      }),
      sort: [
        { getter: "isConverting", desc: false },
        { getter: "pageNumber", desc: false }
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

    if(this.originalDrawingName && this.originalDrawingName.trim() !== drawing.name.trim()) {
      // The state change will cause the list to recreate all it's items (by items I mean the DOM represenation of DrawingListModels).
      // When moving from item a -> b if a is changed b will not recieve the click event and so will not enter edit mode.
      // The delay esures that item b enters edit mode before the list is recreated. 
      setTimeout(() => this.drawingsFacade.editDrawingName(drawing.id, drawing.name, this.originalDrawingName), 10);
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

  itemReordered(e: { toIndex: number, itemData: DrawingListModel}) {
    
    const sortedDrawings = this.drawingsDataSource.items();
   
    let newOrder = 0;
    if(e.toIndex === 0) { //top
      newOrder = sortedDrawings[e.toIndex + 1].order - 1
    }
    else if(e.toIndex === sortedDrawings.length -1) { // bottom
      newOrder = sortedDrawings[e.toIndex -1].order + 1;
    }
    else { // middle
      const orderAbove = sortedDrawings[e.toIndex -1].order;
      const orderBelow = sortedDrawings[e.toIndex + 1].order;
      newOrder = ((orderBelow - orderAbove) / 2 ) + orderAbove;
    }
    
    this.drawingsFacade.editDrawingOrder(e.itemData.id, newOrder, e.itemData.order);
  }
}


