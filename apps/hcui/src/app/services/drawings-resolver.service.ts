import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot, ActivatedRoute } from '@angular/router';
import { Observable, of, race, EMPTY } from 'rxjs';
import { DrawingsFacade, DrawingsActionTypes } from '@hcworkspace/drawings';
import { Actions } from '@ngrx/effects';
import { mapTo, switchMapTo, tap, take, distinctUntilChanged, filter } from 'rxjs/operators';

@Injectable()
export class DrawingsResolverService implements Resolve<boolean> {

  constructor(private drawingsFacade: DrawingsFacade, private actions$: Actions, private router: Router) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {

    this.drawingsFacade.loadAll();

    if (route.fragment !== "_") {
      return of(true);
    }

    const success$ = this.actions$.ofType(DrawingsActionTypes.DrawingsLoaded).pipe(switchMapTo(

      this.drawingsFacade.loaded$.pipe(
        filter(loaded => loaded === true),
        switchMapTo(
          this.drawingsFacade.allDrawings$.pipe(
            tap(drawings => {
              if (drawings.length > 0) {
                this.router.navigate(['takeoff']);
              }

            }))), mapTo(true))));

    const error$ = this.actions$.ofType(DrawingsActionTypes.DrawingsLoadError).pipe(mapTo(false)); // empty observable will cancel navigation
    return race(success$, error$).pipe(take(1));
  }

  
}
