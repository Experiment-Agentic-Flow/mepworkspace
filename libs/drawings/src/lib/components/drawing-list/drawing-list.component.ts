import { Component, Input, HostListener } from '@angular/core';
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
  hasImageLoaded = false;
  currentlyPreviewingDrawing: DrawingListModel;
  allowReordering = false;
  private currentlyEditingDrawing: DrawingListModel;
  private originalDrawingName: string;
  private drawingModels: DrawingListModel[];
  
  constructor(private drawingsFacade: DrawingsFacade) { }

  @Input()
  set drawings(drawings: Drawing[]) {

    this.drawingModels = drawings ? drawings.map(drawing => {
      if(this.currentlyEditingDrawing && drawing.id === this.currentlyEditingDrawing.id) {
        return this.currentlyEditingDrawing;
      }
      else {
        return new DrawingListModel(drawing);
      }
    }) : [];

    this.allowReordering = this.drawingModels.findIndex(x=> x.isConverting) === -1;
    
    this.drawingsDataSource = new DataSource({
      store: new ArrayStore({
        data: this.drawingModels,
      }),
      sort: [
        { getter: "isConverting", desc: false },
        { getter: "order", desc: false }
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

  public imageLoaded() {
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
    this.allowReordering = false;
    this.currentlyEditingDrawing = drawing;
    this.originalDrawingName = drawing.name;
  }

  cancelEdit(drawing: DrawingListModel) {
    if(!this.currentlyEditingDrawing) { return; }
  
    this.currentlyEditingDrawing = null;
    drawing.name = this.originalDrawingName;
    this.allowReordering = true;
  }

  acceptEdit(drawing: DrawingListModel) {
    if(!this.currentlyEditingDrawing) { return; }
    this.currentlyEditingDrawing = null;

    if(this.originalDrawingName && this.originalDrawingName.trim() !== drawing.name.trim()) {
      // The state change will cause the list to recreate all it's items (by items I mean the DOM represenation of DrawingListModels).
      // When moving from item a -> b if a is changed b will not recieve the click event and so will not enter edit mode.
      // The delay esures that item b enters edit mode before the list is recreated. 
      setTimeout(() => {
        this.drawingsFacade.editDrawingName(drawing.id, drawing.name, this.originalDrawingName)
       }, 10);
    }
    this.allowReordering = true;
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

  itemReordered(e: { fromIndex:number, toIndex: number, itemData: DrawingListModel}) {
    
    // Get a reference point so we can determine where the drawing has moved in relation to the overall list of ordered drawings.
    const listDrawings: DrawingListModel[] = this.drawingsDataSource.items();
    const orderedDrawings = this.drawingModels.filter(x => !x.isConverting).sort((a: DrawingListModel, b: DrawingListModel) => a.order - b.order);
    const referenceDrawingIndex = orderedDrawings.findIndex((d)=> d.id === listDrawings[e.toIndex].id);
    
    let newOrder = 0;
    if(referenceDrawingIndex === 0) { // moved to the very top
      newOrder = orderedDrawings[referenceDrawingIndex].order - 0.001;
    }
    else if(referenceDrawingIndex === orderedDrawings.length -1) { // moved to very bottom
      newOrder = orderedDrawings[referenceDrawingIndex].order + 0.001
    }
    else { // moved somewhere in the middle either above or below the reference drawing.
      let drawingOrderBelow;
      let drawingOrderAbove;
      if(e.toIndex > e.fromIndex) { // moved downwards, the ref drawing is above.
        drawingOrderAbove = orderedDrawings[referenceDrawingIndex].order;
        drawingOrderBelow = orderedDrawings[referenceDrawingIndex + 1].order;
      }
      else { // moved upwards, the ref drawing is below.
        drawingOrderAbove = orderedDrawings[referenceDrawingIndex - 1].order;
        drawingOrderBelow = orderedDrawings[referenceDrawingIndex].order;
      }
      newOrder = ((drawingOrderBelow - drawingOrderAbove) / 2 ) + drawingOrderAbove;
    }

    this.drawingsFacade.editDrawingOrder(e.itemData.id, parseFloat(newOrder.toFixed(10)), e.itemData.order);
  }
}


