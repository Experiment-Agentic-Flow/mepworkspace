import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListModel } from './drawing-list.model';
import { confirm } from 'devextreme/ui/dialog';
import { DrawingsFacade } from '../../+state/drawings.facade';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent  {
  drawingListModels: DrawingListModel[];
  currentDrawing: DrawingListModel;
  hasImageLoaded = false;
  console = console;

  @Input() 
  set drawings(drawings: Drawing[]) {
    this.drawingListModels = drawings.map((drawing,index) => new DrawingListModel(drawing, index));
  }

  constructor(private drawingsFacade: DrawingsFacade) {}
  
  public onPreviewDrawing(drawingModel: DrawingListModel)
  {
    this.currentDrawing = drawingModel;
  }

  public imagePopupHidden()
  {
    this.hasImageLoaded = false;
    this.currentDrawing = null;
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

}


