import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { throwError, merge } from 'rxjs';
import { Injectable } from '@angular/core';
import { EstimatesFacade, EstimateActions } from '@hcworkspace/hcui/estimates/data-access';
import { filter, switchMapTo, switchMap, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService implements Resolve<boolean> {
  constructor(private estimatesFacade: EstimatesFacade, private actions$: Actions, private stylesFacade: StylesFacade) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot,) {
    this.estimatesFacade.loadAll();
    this.stylesFacade.setSelectedStyle('default');

    const success$ = this.actions$.pipe(
      ofType(EstimateActions.loadEstimatesSuccess),
      switchMapTo(this.estimatesFacade.loaded$),
      filter((loaded) => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(EstimateActions.loadEstimatesFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
