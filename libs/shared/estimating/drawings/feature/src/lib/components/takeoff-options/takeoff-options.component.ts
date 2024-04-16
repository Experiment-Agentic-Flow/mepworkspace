import { Component, OnInit } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-takeoff-options',
  templateUrl: './takeoff-options.component.html',
  styleUrls: ['./takeoff-options.component.scss'],
})
export class TakeoffOptionsComponent implements OnInit {
  get showSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allActiveDrawings$.pipe(
      map((drawings) => drawings.filter((x) => x.isDigitalDrawing).length > 0)
    );
  }

  constructor(private drawingsFacade: DrawingsFacade) {}

  ngOnInit() {}
}
