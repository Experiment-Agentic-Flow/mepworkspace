import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
//import { race } from 'rxjs/observable/race';
import { of, throwError } from 'rxjs';
import { DrawingsFacade, DrawingsActionTypes } from '@hcworkspace/drawings';
import { Actions, ofType } from '@ngrx/effects';
import { mapTo, switchMapTo, tap, filter, switchMap, take, race, finalize } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { AppState } from '../+state/app.reducer';
import { AppBusy } from '../+state/app.actions';

@Injectable()
export class DrawingsResolverService implements Resolve<boolean> {

  constructor(private drawingsFacade: DrawingsFacade, private actions$: Actions, private router: Router, private store: Store<AppState>) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    this.drawingsFacade.loadAll();
    this.drawingsFacade.loadAllScales();

    const { extras: { state: { from } = { from: '' } } = {} }  = this.router.getCurrentNavigation();

    if (from !== 'estimates') {
        return of(true);
    }

    this.store.dispatch(new AppBusy(true));

    const success$ = this.actions$.pipe(
      ofType(DrawingsActionTypes.DrawingsLoaded),
      switchMapTo(this.drawingsFacade.loaded$),
      filter(loaded => loaded === true),
      switchMapTo(this.drawingsFacade.allDrawings$),
      tap(drawings => {
        if (drawings.length > 0) { this.router.navigate(['takeoff']); }
      }),
      mapTo(true),
    );

    const error$ = this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoadError), switchMap((error) => throwError(error)))

    return success$.pipe(
      race(error$),
      take(1),
      finalize(() => this.store.dispatch(new AppBusy(false))));
  }
}
