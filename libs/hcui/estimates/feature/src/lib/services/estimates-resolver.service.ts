import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimates/data-access';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge, throwError } from 'rxjs';
import { filter, map, mapTo, switchMap, switchMapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class EstimatesResolverService implements Resolve<boolean> {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private actions$: Actions,
    private stylesFacade: StylesFacade,
    private router: Router
  ) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.estimatesFacade.loadAll();
    this.stylesFacade.resetActiveStyle();

    const success$ = this.actions$.pipe(
      ofType(EstimateActions.loadEstimatesSuccess),
      switchMapTo(this.estimatesFacade.loaded$),
      filter((loaded) => loaded === true),
      switchMapTo(this.estimatesFacade.nextSelectedEstimate$),
      map((nextSelectedEstimate) => {
        if (nextSelectedEstimate) {
          this.estimatesFacade.selectEstimate(nextSelectedEstimate.id);
          this.estimatesFacade.selectNextEstimate(null); //clear
          this.router.navigate(['drawings']);
        }
      }),
      mapTo(true)
    );

    const error$ = this.actions$.pipe(
      ofType(EstimateActions.loadEstimatesFailure),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
