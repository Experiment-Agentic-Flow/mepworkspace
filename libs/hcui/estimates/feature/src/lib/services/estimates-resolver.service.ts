import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { throwError, merge } from 'rxjs';
import { Injectable } from '@angular/core';
import { EstimatesFacade, EstimatesActionTypes } from '@hcworkspace/hcui/estimates/data-access';
import { filter, switchMapTo, switchMap, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService implements Resolve<boolean> {
  constructor(private estimatesFacade: EstimatesFacade, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.estimatesFacade.loadAll();

    const success$ = this.actions$.pipe(
      ofType(EstimatesActionTypes.EstimatesLoaded),
      switchMapTo(this.estimatesFacade.loaded$),
      filter((loaded) => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(EstimatesActionTypes.EstimatesLoadError),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
