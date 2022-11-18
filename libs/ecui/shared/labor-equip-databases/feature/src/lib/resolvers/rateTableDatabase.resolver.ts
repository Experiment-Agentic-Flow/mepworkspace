import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { of, throwError, merge } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { mapTo, filter, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqDbsActionTypes } from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';

@Injectable({
  providedIn: 'root',
})
export class RateTableDatabaseResolver implements Resolve<boolean> {
  constructor(
    private labEqDbFacade: LabEqDbsFacade,
    private actions$: Actions,
    private router: Router,
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.labEqDbFacade.loadAllLabEqDbs();

    const { extras: { state: { waitForResolver } = { waitForResolver: false } } = {} } =
      this.router.getCurrentNavigation();

    if (!waitForResolver) return of(true);

    const success$ = 
      this.actions$.pipe(
          ofType(LabEqDbsActionTypes.LabEqDbsLoaded),
          withLatestFrom(this.labEqDbFacade.loaded$),
          filter(([action, loaded]) => loaded ),
        mapTo(true)
    );

    const error$ = 
      this.actions$.pipe(
        ofType(LabEqDbsActionTypes.LabEqDbsLoadError), 
        withLatestFrom(this.labEqDbFacade.error$),
        switchMap(([action, error]) => throwError(error)));

    return merge(success$, error$).pipe(take(1));
  }
}
