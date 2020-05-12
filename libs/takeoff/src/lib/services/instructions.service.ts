import { Injectable } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { Observable, of } from 'rxjs';
import { switchMap, combineLatest } from 'rxjs/operators';
import { TakeoffFacade } from '../+state/takeoff.facade';


@Injectable({
  providedIn: 'root'
})
export class InstructionsService {

  constructor(
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade
  ) { }

  showTakeoffInstructions$(): Observable<boolean> {
    return this.takeoffFacade.loaded$.pipe(
      combineLatest(this.drawingsFacade.activeDrawingScale$, this.takeoffFacade.allTakeoff$),
      switchMap(([hasLoaded, activeDrawingScale, allTakeoff]) => {
        if (hasLoaded && activeDrawingScale && allTakeoff.length === 0) {
          return of(true);
        }
        else {
          return of(false);
        }
      })
    )
  }

  showScaleInstructions$(enableOST: boolean): Observable<boolean> {
    return this.drawingsFacade.isDigitalDrawing$.pipe(
      combineLatest(this.drawingsFacade.activeDrawingScale$, this.takeoffFacade.isTicksheetCollapsed$),
      switchMap(([isDigitalDrawing, activeDrawingScale, isTicksheetCollapsed]) => {
        return of(isDigitalDrawing && !activeDrawingScale && (enableOST && !isTicksheetCollapsed));
      })
    )
  }

}
