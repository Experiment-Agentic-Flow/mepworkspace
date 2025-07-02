import { inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, Observable, of, throwError } from 'rxjs';
import { filter, map, switchMap, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class WbsNodesResolverService {
  readonly wbsApi = inject(HcuiWbsApi);
  readonly hcuiEstimatesApi = inject(HcuiEstimatesApi)
  readonly actions$ = inject(Actions);

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Observable<boolean> {
    return combineLatest([this.wbsApi.customerForestId$, this.hcuiEstimatesApi.estimateWbsTreeList$]).pipe(
      take(1),
      filter(([customerForestId]) => customerForestId != null),
      switchMap(([customerForestId, estimateWbsTrees]) => {
        const treeIds = estimateWbsTrees.map((tree) => tree.id);
        // Check if all trees are already loaded
        if (this.wbsApi.isForestTreeDataLoaded(customerForestId, treeIds)) {
          return of(true);
        }

        let treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = [];

        treeInformationList = estimateWbsTrees.map(
          (estimateTree) =>
            <{ forestId: string; treeId: string; deletedNodes: boolean }>{
              forestId: customerForestId,
              treeId: estimateTree.id,
              deletedNodes: true,
            }
        );

        this.wbsApi.loadNodes(treeInformationList);

        const success$ = this.actions$.pipe(
          ofType(WbsActions.loadNodesSuccess),
          switchMap(() => this.wbsApi.nodesLoaded$),
          filter((nodesLoaded) => nodesLoaded),
          map(() => true)
        );

        const error$ = this.actions$.pipe(
          ofType(WbsActions.loadNodesError),
          switchMap((error) => throwError(() => error))
        );

        return merge(success$, error$).pipe(take(1));
      })
    );
  }
}
