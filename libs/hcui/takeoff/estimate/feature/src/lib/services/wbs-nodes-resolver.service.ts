import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { filter, switchMap, take } from 'rxjs/operators';
import { Observable, merge, throwError, combineLatest } from 'rxjs';
import { StateService } from '../application-services/state.service';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Tier } from '@hcworkspace/hcui/wbs/model';

@Injectable({
  providedIn: 'root',
})
export class WbsNodesResolverService {
  constructor(private stateService: StateService, private actions$: Actions) { }

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Observable<boolean> {
    combineLatest([this.stateService.estimateReferenceTrees$, this.stateService.customerForest$, this.stateService.featureEstimateLevelWBS$, this.stateService.estimateWbsTrees$])
      .pipe(
        take(1),
        filter(
          ([estimateReferenceTrees, customerForest, featureEstimateLevelWBS, estimateWbsTrees]) => customerForest != null
        )
      )
      .subscribe(([companyLevelTrees, customerForest, featureEstimateLevelWBS, estimateLevelTrees]) => {
        let treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = [];

        if (featureEstimateLevelWBS && companyLevelTrees.length === 0) {

          treeInformationList = estimateLevelTrees.map(
            (estimateTree) =>
              <{ forestId: string; treeId: string; deletedNodes: boolean }>{
                forestId: customerForest,
                treeId: estimateTree.id,
                deletedNodes: true,
              }
          );
        } else {

          treeInformationList = companyLevelTrees.map(
            (estimateTree) =>
              <{ forestId: string; treeId: string; deletedNodes: boolean }>{
                forestId: customerForest,
                treeId: estimateTree.treeId,
                deletedNodes: true,
              }
          );

          const systemCategoryBase = companyLevelTrees.find(
            (estimateTree) =>
              estimateTree.tier === Tier.Base &&
              (estimateTree.region === 'US' || estimateTree.region === 'CA') &&
              estimateTree.industry === DiscriminatorIndustry.Mechanical
          );

          if (systemCategoryBase != null) {
            treeInformationList.push({
              forestId: systemCategoryBase.forestId,
              treeId: systemCategoryBase.treeId,
              deletedNodes: false,
            });
          }

          const systemCategoryPro = companyLevelTrees.find(
            (estimateTree) =>
              estimateTree.tier === Tier.Pro &&
              (estimateTree.region === 'US' || estimateTree.region === 'CA') &&
              estimateTree.industry === DiscriminatorIndustry.Mechanical &&
              estimateTree.treeName === 'WorkBreakdown2'
          );

          if (systemCategoryPro != null) {
            treeInformationList.push({
              forestId: systemCategoryPro.forestId,
              treeId: systemCategoryPro.treeId,
              deletedNodes: false,
            });
          }
        }
        return this.stateService.loadNodes(treeInformationList);
      });

    const success$ = this.actions$.pipe(
      ofType(WbsActions.loadNodesSuccess),
      switchMap(() => this.stateService.nodesLoaded$),
      filter((nodesLoaded) => nodesLoaded)
    );

    const error$ = this.actions$.pipe(
      ofType(WbsActions.loadNodesError),
      switchMap((error) => throwError(() => error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
