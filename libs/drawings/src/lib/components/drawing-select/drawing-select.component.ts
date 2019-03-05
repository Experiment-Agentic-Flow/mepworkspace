import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Observable } from 'rxjs';
import { Drawing } from '../../models/drawing-model';

@Component({
  selector: 'mep-drawing-select',
  templateUrl: './drawing-select.component.html',
  styleUrls: ['./drawing-select.component.css']
})
export class DrawingSelectComponent implements OnInit {
  selectedId$: Observable<string>;
  selectedDrawing$: Observable<Drawing>;
  drawings$: Observable<Drawing[]>;

  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private drawingsFacade: DrawingsFacade) {
    this.drawings$ = drawingsFacade.allDrawings$;
    this.selectedDrawing$ = drawingsFacade.selectedDrawing$;
    this.selectedId$ = drawingsFacade.selectedId$;
   }

  ngOnInit() {
  }

  onDrawingChanged(event) {
    this.drawingsFacade.selectDrawing(event.value);
  }
}
