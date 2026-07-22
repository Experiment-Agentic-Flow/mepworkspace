import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot } from '@angular/router';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, Observable, of, throwError } from 'rxjs';
import { filter, map, switchMap, take } from 'rxjs/operators';

export const WbsNodesResolver: ResolveFn<boolean> = (
  _route: ActivatedRouteSnapshot,
  _state: RouterStateSnapshot
): Observable<boolean> => {
  const wbsApi = inject(HcuiWbsApi);
  const hcuiEstimatesApi = inject(HcuiEstimatesApi);
  const actions$ = inject(Actions);

  return combineLatest([toObservable(wbsApi.customerForestId), hcuiEstimatesApi.estimateWbsTreeList$]).pipe(
    take(1),
    filter(([customerForestId]) => customerForestId != null),
    switchMap(([customerForestId, estimateWbsTrees]) => {
      const treeIds = estimateWbsTrees.map((tree) => tree.id);
      // Check if all trees are already loaded
      if (wbsApi.isForestTreeDataLoaded(customerForestId, treeIds)) {
        return of(true);
      }

      const treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = estimateWbsTrees.map(
        (estimateTree) => ({
          forestId: customerForestId,
          treeId: estimateTree.id,
          deletedNodes: true,
        })
      );

      wbsApi.loadNodes(treeInformationList);

      const success$ = actions$.pipe(
        ofType(WbsActions.loadNodesSuccess),
        switchMap(() => wbsApi.nodesLoaded$),
        filter((nodesLoaded) => nodesLoaded),
        map(() => true)
      );

      const error$ = actions$.pipe(
        ofType(WbsActions.loadNodesError),
        switchMap((error) => throwError(() => error))
      );

      return merge(success$, error$).pipe(take(1));
    })
  );
};
