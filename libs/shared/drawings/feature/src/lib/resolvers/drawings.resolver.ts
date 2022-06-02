import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { of, throwError, merge, zip, combineLatest, race } from 'rxjs';
import { DrawingsFacade, DrawingsActionTypes } from '@hcworkspace/shared/drawings/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { mapTo, switchMapTo, filter, switchMap, take, map } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { SortOrder } from '@hcworkspace/shared/drawings/model';

@Injectable({
  providedIn: 'root'
})
export class DrawingsResolver implements Resolve<boolean> {

  constructor(private drawingsFacade: DrawingsFacade, private actions$: Actions, private router: Router, private stateService: StateService) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    let selectedEstimateId;

    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      selectedEstimateId = estimateId;
      this.drawingsFacade.loadAll(estimateId);
    });

    this.drawingsFacade.loaded$.pipe(
      filter(x => x === true),
      take(1)
    ).subscribe(_ =>{
      this.drawingsFacade.loadAllScales();
      this.drawingsFacade.getDrawingsWithAnnotations(selectedEstimateId);
      this.drawingsFacade.sortDrawings('name', SortOrder.asc);
    });

    const { extras: { state: { waitForResolver } = { waitForResolver: false } } = {} } = this.router.getCurrentNavigation();

    if (!waitForResolver) return of(true);

    const success$ = zip(
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoaded)),
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingScalesLoaded))
    ).pipe(
      switchMapTo(combineLatest([this.drawingsFacade.loaded$, this.drawingsFacade.scalesLoaded$])),
      filter(([drawingsLoaded, scalesLoaded]) => drawingsLoaded && scalesLoaded),
      switchMapTo(this.drawingsFacade.allDrawings$),
      map((drawings) => {
        if (drawings.filter(x => x.isDigitalDrawing).length > 0) {
          this.router.navigate(['takeoff']);
        } else {
          this.router.navigate(['ticksheet']);
        }
      }),
      mapTo(true)
    );

    const error$ = merge(
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoadError)),
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingScalesLoadError))
    ).pipe(
      switchMap((drawingsError, scaleError) => throwError(drawingsError ? drawingsError : scaleError))
    );

    return merge(success$, error$).pipe(take(1));
  }
}