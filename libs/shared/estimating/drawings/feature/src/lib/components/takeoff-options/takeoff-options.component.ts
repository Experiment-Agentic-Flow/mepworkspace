import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

// TODO: move this component to hcui
@Component({
  selector: 'mep-takeoff-options',
  templateUrl: './takeoff-options.component.html',
  styleUrls: ['./takeoff-options.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffOptionsComponent {
  get showSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allActiveDrawings$.pipe(
      map((drawings) => drawings.filter((x) => x.isDigitalDrawing).length > 0)
    );
  }

  constructor(private drawingsFacade: DrawingsFacade) {}
}
