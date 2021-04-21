import { loadDirectCostsFailure } from './../+state/direct-costs.actions';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { merge, Observable, throwError } from 'rxjs';
import { filter, switchMap, take } from 'rxjs/operators';
import { DirectCostsFacade } from './../+state/direct-costs.facade';
import * as DirectCostsActions from './../+state/direct-costs.actions';

@Injectable()
export class DirectCostsResolverService implements Resolve<boolean> {
  constructor(private directCostsFacade: DirectCostsFacade, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    this.directCostsFacade.loadDirectCosts({ contractId: '8c25fade-1d66-4409-900d-8ce07de33537' });

    const success$ = this.directCostsFacade.directCostsLoadedStatus$.pipe(
      filter((loaded) => loaded),
      take(1)
    );

    const error$ = this.actions$.pipe(
      ofType(DirectCostsActions.loadDirectCostsFailure.type),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
