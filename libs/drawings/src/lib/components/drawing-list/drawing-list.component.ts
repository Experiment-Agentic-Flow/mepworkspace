import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DrawingListModel } from './drawing-list.model';
import { NameEditedEvent } from '../drawing-list-item/drawing-list-item.component';
import { Drawing } from '../../models/drawing-model';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent {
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

  onPreviewDrawing(drawingModel: DrawingListModel)
  {
    this.currentDrawing = drawingModel;
  }

  imagePopupHidden(){
    this.hasImageLoaded = false;
    this.currentDrawing = null;
  }

  imageLoad() {
    this.hasImageLoaded = true;
  }
}


