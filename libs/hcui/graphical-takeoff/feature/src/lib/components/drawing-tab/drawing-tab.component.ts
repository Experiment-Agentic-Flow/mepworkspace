import { Component, Input, OnInit } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss']
})
export class DrawingTabComponent implements OnInit {

  @Input() drawings: any[];
  selectedDrawingId$;
  isDrawingSelectOpen: boolean = false;
  allScales = [];
  alive = true;

  constructor(private drawingsFacade: DrawingsFacade) {
    this.selectedDrawingId$ = drawingsFacade.selectedId$;
    this.drawingsFacade.allScales$
      .pipe(takeWhile(() => this.alive))
      .subscribe(scales => this.allScales = scales);
  }

  ngOnInit() {
  }

  getScaleStringById(scaleId) {
    let foundScale = this.allScales.find(x => x.id == scaleId);
    if(foundScale) {
      return foundScale.name;
    }
    return "No Scale";
  }

  toggleDrawingSelect() {
    this.isDrawingSelectOpen = !this.isDrawingSelectOpen;
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
