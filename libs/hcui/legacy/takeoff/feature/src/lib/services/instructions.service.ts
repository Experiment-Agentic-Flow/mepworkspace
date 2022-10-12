import { Injectable } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TakeoffFacade } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class InstructionsService {
  constructor(private takeoffFacade: TakeoffFacade, private drawingsFacade: DrawingsFacade) {}

  showTakeoffInstructions$(): Observable<boolean> {
    return combineLatest([
      this.takeoffFacade.loaded$,
      this.drawingsFacade.activeDrawingScale$,
      this.takeoffFacade.allTakeoff$,
    ]).pipe(
      switchMap(([hasLoaded, activeDrawingScale, allTakeoff]) => {
        if (hasLoaded && activeDrawingScale && allTakeoff.length === 0) {
          return of(true);
        } else {
          return of(false);
        }
      })
    );
  }

  showScaleInstructions$(enableOST: boolean): Observable<boolean> {
    return combineLatest([
      this.drawingsFacade.isDigitalDrawing$,
      this.drawingsFacade.activeDrawingScale$,
      this.takeoffFacade.isTicksheetCollapsed$,
    ]).pipe(
      switchMap(([isDigitalDrawing, activeDrawingScale, isTicksheetCollapsed]) => {
        return of(isDigitalDrawing && !activeDrawingScale && enableOST && !isTicksheetCollapsed);
      })
    );
  }
}
