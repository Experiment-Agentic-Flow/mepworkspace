import { Component, OnInit } from '@angular/core';
import { DrawingsFacade } from '../../+state/drawings.facade';
import { Observable } from 'rxjs';
import { Drawing } from 'libs/drawings/src/lib/+state/drawings.reducer';

@Component({
  selector: 'hcworkspace-drawing',
  templateUrl: './drawing.component.html',
  styleUrls: ['./drawing.component.scss']
})
export class DrawingComponent implements OnInit {

  drawings$: Observable<Drawing[]>;

  constructor(private drawingsFacade: DrawingsFacade) { 
    this.drawings$ = drawingsFacade.allDrawings$;
  }

  ngOnInit() {
    this.drawingsFacade.loadAll();
  }
}
