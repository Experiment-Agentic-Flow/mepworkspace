import { Injectable } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { watch } from 'rxjs-watcher';
import { TakeoffFacade } from '@hcworkspace/persist';
import { Observable, of } from 'rxjs';
import { switchMap, combineLatest } from 'rxjs/operators';


@Injectable({
  providedIn: 'root'
})
export class TicksheetService {

  constructor(
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade
  ) { }

  showTakeoffInstructions$(): Observable<boolean> {
    return this.takeoffFacade.loaded$.pipe(
      combineLatest(this.drawingsFacade.activeDrawingScale$, this.takeoffFacade.allTakeoff$),
      watch('show takeoff instructions'),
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
      watch('show scale instructions'),
      switchMap(([isDigitalDrawing, activeDrawingScale, isTicksheetCollapsed]) => {
        return of(isDigitalDrawing && !activeDrawingScale && (enableOST && !isTicksheetCollapsed));
      })
    )
  }

}
