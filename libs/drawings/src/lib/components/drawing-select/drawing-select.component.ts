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
  @Input() selectId;
  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private drawingsFacade: DrawingsFacade) {
    this.drawings$ = drawingsFacade.allDrawings$;
    this.selectedDrawing$ = drawingsFacade.selectedDrawing$;
    this.selectedId$ = drawingsFacade.selectedId$;
   }

  ngOnInit() {
    //forcing a build
    if(!this.selectId)//hit when not in edit mode
      this.selectId = "drawingSelectBox"; //if in edit mode, this will be hit
  }

  onDrawingChanged(event) {
    this.drawingsFacade.selectDrawing(event.value);
  }
}
