import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { filter, map, switchMap, take, withLatestFrom, switchMapTo } from 'rxjs/operators';
import { Observable, merge, throwError, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffResolverService implements Resolve<boolean> {
  constructor(private stateService: StateService, private actions$: Actions) {}

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Observable<boolean> {
    this.stateService.featureWBS$
      .pipe(
        filter((isWbsFeature) => isWbsFeature),
        withLatestFrom(this.stateService.regionIndustryReferenceTreeId$, this.stateService.customerForest$),
        take(1)
      )
      .subscribe(([_, treeId, customerForest]) => {
        if (treeId != null && customerForest != null) {
          return this.stateService.loadNodes(customerForest, treeId);
        }
      });

    const wbsFeatureFlagNotRequired$ = this.stateService.featureWBS$.pipe(
      filter((isWbsFeature) => !isWbsFeature),
      take(1),
      switchMap(isWbsFeature => of(!isWbsFeature))
    );

    const success$ = this.actions$.pipe(
      ofType(WbsActions.loadNodesSuccess),
      switchMapTo(this.stateService.nodesLoaded$),
      filter((nodesLoaded) => nodesLoaded)
    );

    const error$ = this.actions$.pipe(
      ofType(WbsActions.loadNodesError),
      switchMap((error) => throwError(error))
    );

    return merge(wbsFeatureFlagNotRequired$, success$, error$).pipe(take(1));
  }
}
