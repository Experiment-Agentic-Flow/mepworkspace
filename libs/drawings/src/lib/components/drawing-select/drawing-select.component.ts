import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Observable, combineLatest } from 'rxjs';
import { Drawing } from '../../models/drawing-model';

@Component({
  selector: 'mep-drawing-select',
  templateUrl: './drawing-select.component.html',
  styleUrls: ['./drawing-select.component.css']
})
export class DrawingSelectComponent implements OnInit, OnDestroy {
  selectedId$: Observable<string>;
  selectedDrawing$: Observable<Drawing>;
  drawings$: Observable<Drawing[]>;
  drawingSub: any;

  @Output() drawingSelectedEvent = new EventEmitter<any>();

  constructor(private drawingsFacade: DrawingsFacade) {
    this.drawings$ = drawingsFacade.allDrawings$;
    this.selectedDrawing$ = drawingsFacade.selectedDrawing$;
    this.selectedId$ = drawingsFacade.selectedId$;
   }

  ngOnInit() {

  this.drawingSub = combineLatest(this.drawings$, this.selectedDrawing$, (drawings, selDrawing) => ({drawings, selDrawing}))
    .subscribe(pair => {
           if(!pair.selDrawing && pair.drawings && pair.drawings.length >0){
            this.drawingsFacade.selectDrawing(pair.drawings[0].id);
            console.log("Still I've no selected drawing oh no!!!!!!")
           }
       })

    // //forcing a build
    // if(!this.selectId)//hit when not in edit mode
    //   this.selectId = "drawingSelectBox"; //if in edit mode, this will be hit
  }

  onDrawingChanged(event) {
    this.drawingsFacade.selectDrawing(event.value);
  }

  ngOnDestroy(){
    if(this.drawingSub) this.drawingSub.unsubscribe();
  }

}
