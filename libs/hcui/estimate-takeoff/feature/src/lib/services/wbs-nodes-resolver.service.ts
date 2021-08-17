import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { filter, switchMap, take, withLatestFrom, switchMapTo } from 'rxjs/operators';
import { Observable, merge, throwError, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class WbsNodesResolverService implements Resolve<boolean> {
  constructor(private stateService: StateService, private actions$: Actions) {}

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Observable<boolean> {
    this.stateService.featureWBS$
      .pipe(
        filter((isWbsFeature) => isWbsFeature),
        withLatestFrom(this.stateService.regionIndustryReferenceTree$, this.stateService.customerForest$),
        take(1)
      )
      .subscribe(([_, regionIndustryReferenceTree, customerForest]) => {
        const treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = [];
        if (regionIndustryReferenceTree != null && customerForest != null) {
          treeInformationList.push({
            forestId: customerForest,
            treeId: regionIndustryReferenceTree.treeId,
            deletedNodes: true,
          });
        }
        if (
          (regionIndustryReferenceTree.region === 'US' || regionIndustryReferenceTree.region === 'CA') &&
          regionIndustryReferenceTree.industry === DiscriminatorIndustry.Mechanical
        ) {
          treeInformationList.push({
            forestId: regionIndustryReferenceTree.forestId,
            treeId: regionIndustryReferenceTree.treeId,
            deletedNodes: false,
          });
        }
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
