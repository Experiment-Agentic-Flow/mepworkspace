import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot, ActivatedRoute } from '@angular/router';
import { of, race, merge, throwError } from 'rxjs';
import { DrawingsFacade, DrawingsActionTypes } from '@hcworkspace/drawings';
import { Actions, ofType } from '@ngrx/effects';
import { mapTo, switchMapTo, tap, filter, switchMap, map, take } from 'rxjs/operators';
import { AppState } from '../+state/app.reducer';
import { Store } from '@ngrx/store';
import { AppBusy } from '../+state/app.actions';

@Injectable()
export class DrawingsResolverService implements Resolve<boolean> {

  constructor(private drawingsFacade: DrawingsFacade, private actions$: Actions, private router: Router, private store: Store<AppState>) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    
    this.drawingsFacade.loadAll();
    
    if (route.fragment !== "_") {
      return of(true);
    }

    this.store.dispatch(new AppBusy(true));

    const success$ = this.actions$.pipe(
      ofType(DrawingsActionTypes.DrawingsLoaded),
      switchMapTo(this.drawingsFacade.loaded$),
      filter(loaded => loaded === true),
      tap(()=> this.store.dispatch(new AppBusy(false))),
      switchMapTo(this.drawingsFacade.allDrawings$),
      tap(drawings => {
        if (drawings.length > 0) { this.router.navigate(['takeoff']); }
      }),
      mapTo(true),
    );

    const error$ = this.actions$.pipe(
      ofType(DrawingsActionTypes.DrawingsLoadError),
      tap(()=> this.store.dispatch(new AppBusy(false))),
      switchMap((error)=> throwError(error).pipe(take(1)))
    )

    return race(success$, error$).pipe(take(1));
  }
  
}
