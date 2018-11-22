import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-drawing-select',
  templateUrl: './drawing-select.component.html',
  styleUrls: ['./drawing-select.component.css']
})
export class DrawingSelectComponent implements OnInit {
  //@Input() drawings: Array<any>;
  //selectedDrawing: Observable<Drawing>;
  selectedId: Observable<string>;
  drawings$: Observable<Drawing[]>;
  @Output() drawingSelectedEvent = new EventEmitter<any>();



  constructor(private drawingsFacade: DrawingsFacade) {
    this.drawings$ = drawingsFacade.allDrawings$;
    this.selectedId = drawingsFacade.selectedId$;
   }

  ngOnInit() {
    this.drawingsFacade.loadAll();
  }

  onDrawingChanged(event) {
    this.drawingsFacade.selectDrawing(event.value);
  }
}
