import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { filter, switchMap, take, withLatestFrom, switchMapTo, map } from 'rxjs/operators';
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
        withLatestFrom(
          this.stateService.estimateIndustry$,
          this.stateService.estimateRegion$,
          this.stateService.estimateWbsTreeList$,
          this.stateService.customerForest$
        ),
        take(1)
      )
      .subscribe(([_, industry, region, wbsTreeList, customerForest]) => {
        const treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = [];
        wbsTreeList.map((wbsTree) => {
          if (wbsTree != null && customerForest != null) {
            treeInformationList.push({
              forestId: customerForest,
              treeId: wbsTree.id,
              deletedNodes: true,
            });
          }

          if ((region === 'US' || region === 'CA') && industry === DiscriminatorIndustry.Mechanical) {
            let wbsForestId;
            this.stateService
              .getWbsReferenceDataByTreeId(wbsTree.id)
              .pipe()
              .subscribe((wbs) => {
                wbsForestId = wbs.forestId;
              });

            treeInformationList.push({
              forestId: wbsForestId,
              treeId: wbsTree.id,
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
