import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot, ActivatedRoute } from '@angular/router';
import { of, race, merge, throwError, pipe } from 'rxjs';
import { DrawingsFacade, DrawingsActionTypes } from '@hcworkspace/drawings';
import { Actions, ofType } from '@ngrx/effects';
import { mapTo, switchMapTo, tap, filter, switchMap, map, take } from 'rxjs/operators';

@Injectable()
export class DrawingsResolverService implements Resolve<boolean> {

  constructor(private drawingsFacade: DrawingsFacade, private actions$: Actions, private router: Router) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    this.drawingsFacade.loadAll();

    if (route.fragment !== "_") {
      return of(true);
    }

    const success$ = this.actions$.pipe(
      ofType(DrawingsActionTypes.DrawingsLoaded),
      switchMapTo(this.drawingsFacade.loaded$),
      filter(loaded => loaded === true),
      switchMapTo(this.drawingsFacade.allDrawings$),
      tap(drawings => {
        if (drawings.length > 0) {
          this.router.navigate(['takeoff']);
        }
      }),
      mapTo(true)
    );

    const error$ = this.actions$.pipe(ofType(DrawingsActionTypes.DrawingsLoadError), switchMap((error)=>throwError(error)));

    return race(success$, error$);
  }

}
