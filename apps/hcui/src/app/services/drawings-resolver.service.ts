import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { of, throwError, merge, zip, combineLatest } from 'rxjs';
import { DrawingsFacade, DrawingsActionTypes } from '@hcworkspace/drawings';
import { Actions, ofType } from '@ngrx/effects';
import { mapTo, switchMapTo, tap, filter, switchMap, take, race, finalize, map } from 'rxjs/operators';
import { EstimatesActionTypes } from '@hcworkspace/persist';

@Injectable()
export class DrawingsResolverService implements Resolve<boolean> {

  constructor(private drawingsFacade: DrawingsFacade, private actions$: Actions, private router: Router) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    
    this.drawingsFacade.loadAll();
    this.drawingsFacade.loadAllScales();

    const { extras: { state: { waitForResolver } = { waitForResolver: false } } = { } }  = this.router.getCurrentNavigation();
    
    if (!waitForResolver) { return of(true); }

    const success$ = zip(
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoaded)),
      this.actions$.pipe(ofType(DrawingsActionTypes.DrawingScalesLoaded))
    ).pipe(
      switchMapTo(combineLatest([this.drawingsFacade.loaded$, this.drawingsFacade.scalesLoaded$])),
      filter(([drawingsLoaded, scalesLoaded]) => drawingsLoaded && scalesLoaded),
      switchMapTo(this.drawingsFacade.allDrawings$),
      map((drawings) => {
        if(drawings.filter(x => x.isDigitalDrawing).length > 0) {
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

    // Using merge over race due to an issue with race typings not allowing pipeable operators when 
    // one of the observable<T> is observable never.
    return merge(success$, error$).pipe(take(1));
  }
}
