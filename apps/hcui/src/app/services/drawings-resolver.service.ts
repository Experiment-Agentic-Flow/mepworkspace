import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot, ActivatedRoute } from '@angular/router';
import { of, race, merge, throwError } from 'rxjs';
import { DrawingsFacade, DrawingsActionTypes } from '@hcworkspace/drawings';
import { Actions } from '@ngrx/effects';
import { mapTo, switchMapTo, tap, filter, switchMap, map } from 'rxjs/operators';

@Injectable()
export class DrawingsResolverService implements Resolve<boolean> {

  constructor(private drawingsFacade: DrawingsFacade, private actions$: Actions, private router: Router) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    
    this.drawingsFacade.loadAll();
    
    if (route.fragment !== "_") {
      return of(true);
    }

    const success$ = this.actions$.ofType(DrawingsActionTypes.DrawingsLoaded).pipe(
      switchMapTo(this.drawingsFacade.loaded$),
      filter(loaded => loaded === true),
      switchMapTo(this.drawingsFacade.allDrawings$),
      tap(drawings => {
        if (drawings.length > 0) {
          this.router.navigate(['takeoff']);
        }
      }),
      map(() => true)
    );

    const error$ = this.actions$.ofType(DrawingsActionTypes.DrawingsLoadError).pipe(tap(() => {
    }), switchMap((error)=>throwError(error))).take(1);

    return race(success$, error$).take(1);
  }
  
}
