import { combineLatest } from 'rxjs';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { filter, switchMap, take, withLatestFrom, switchMapTo } from 'rxjs/operators';
import { Observable, merge, throwError, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry, Tier } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({
  providedIn: 'root',
})
export class WbsNodesResolverService implements Resolve<boolean> {
  wbsReferenceData: WbsReferenceData[];
  constructor(private stateService: StateService, private actions$: Actions) {}

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Observable<boolean> {
    combineLatest([this.stateService.estimateReferenceTrees$, this.stateService.customerForest$])
      .pipe(
        take(1),
        filter(
          ([estimateReferenceTrees, customerForest]) => estimateReferenceTrees.length > 0 && customerForest != null
        )
      )
      .subscribe(([estimateTrees, customerForest]) => {
        const treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = [];
        estimateTrees.map((estimateTree) => {
          treeInformationList.push({
            forestId: customerForest,
            treeId: estimateTree.treeId,
            deletedNodes: true,
          });

          //add the default treeInformation only for the customers with Tier Base
          if (
            estimateTree.tier === Tier.Base &&
            (estimateTree.region === 'US' || estimateTree.region === 'CA') &&
            estimateTree.industry === DiscriminatorIndustry.Mechanical
          ) {
            treeInformationList.push({
              forestId: estimateTree.forestId,
              treeId: estimateTree.treeId,
              deletedNodes: false,
            });
          }
        });
        return this.stateService.loadNodes(treeInformationList);
      });

    const wbsFeatureFlagNotRequired$ = this.stateService.featureWBS$.pipe(
      filter((isWbsFeature) => !isWbsFeature),
      take(1),
      switchMap((isWbsFeature) => of(!isWbsFeature))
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
