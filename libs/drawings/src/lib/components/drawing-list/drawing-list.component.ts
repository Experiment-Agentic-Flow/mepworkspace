import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListModel } from './drawing-list.model';
import { NameEditedEvent } from '../drawing-list-item/drawing-list-item.component';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent implements OnInit {
  drawingListModels: DrawingListModel[];
  currentDrawing: DrawingListModel;
  hasImageLoaded = false;

  @Output()
  nameEdited = new EventEmitter<NameEditedEvent>();

  @Input() 
  set drawings(drawings: Drawing[]) {
    this.drawingListModels = drawings.map((drawing,index) => new DrawingListModel(drawing, index));
  }

  constructor() {}

  ngOnInit() { }

  itemSelected(item: DrawingListModel) {
    console.log("id=" + item.id);
    this.currentDrawing = item;
  }

  imagePopupHidden(){
    this.hasImageLoaded = false;
    this.currentDrawing = null;
  }

  imageLoad() {
    this.hasImageLoaded = true;
  }
}


