import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListModel } from './drawing-list.model';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { NameEditedEvent } from '../drawing-list-item/drawing-list-item.component';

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

  @Output()
  nameEdited = new EventEmitter<NameEditedEvent>();

  @Input() 
  set drawings(drawings: Drawing[]) {
    this.drawingListModels = drawings.map((drawing,index) => new DrawingListModel(drawing, index));
  }

  constructor(private drawingsFacade: DrawingsFacade) {}

  public onPreviewDrawing(drawingModel: DrawingListModel)
  onPreviewDrawing(drawingModel: DrawingListModel)
  {
    this.currentDrawing = drawingModel;
  }

  public onDeleteDrawing(drawingModel: DrawingListModel) {
    this.drawingsFacade.deleteDrawing(drawingModel.id);
  }

  public imagePopupHidden()
  {
    this.hasImageLoaded = false;
    this.currentDrawing = null;
  }

  imageLoad() {
    this.hasImageLoaded = true;
  }
}


