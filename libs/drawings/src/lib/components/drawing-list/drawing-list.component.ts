import { Component, OnInit, Input } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListModel } from './drawing-list.model';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent implements OnInit {
  drawingListModels: DrawingListModel[];
  currentDrawing: DrawingListModel;
  hasImageLoaded = false;

  @Input() 
  set drawings(drawings: Drawing[]) {
    this.drawingListModels = drawings.map(drawing => new DrawingListModel(drawing, drawings.indexOf(drawing)));
  }

  constructor() {}

  ngOnInit() { }

  public itemSelected(item: DrawingListModel)
  {
    console.log("id=" + item.id);
    this.currentDrawing = item;
  }

  public imagePopupHidden()
  {
    this.hasImageLoaded = false;
    this.currentDrawing = null;
  }

  public imageLoad()
  {
    this.hasImageLoaded = true;
  }
}


