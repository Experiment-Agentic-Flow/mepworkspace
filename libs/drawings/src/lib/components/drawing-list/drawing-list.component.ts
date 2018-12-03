import { Component, OnInit, Input } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListModel } from './drawing-list.model';

import { DrawingsModule } from '../../drawings.module';
import { DrawingsFacade } from '../../+state/drawings.facade';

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
    this.drawingListModels = drawings.map((drawing,index) => new DrawingListModel(drawing, index));
  }

  constructor(private drawingsFacade: DrawingsFacade) {}

  ngOnInit() { }

  public onPreviewDrawing(drawingModel: DrawingListModel)
  {
    this.currentDrawing = drawingModel;
  }

  public onDeleteDrawing(drawingMode: DrawingListModel) {
    this.drawingsFacade.deleteDrawing(drawingModel.id);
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


