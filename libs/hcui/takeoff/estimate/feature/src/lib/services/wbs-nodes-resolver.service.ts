import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { inject, Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { filter, switchMap, take, map } from 'rxjs/operators';
import { Observable, merge, throwError, combineLatest, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';

@Injectable({
  providedIn: 'root',
})
export class WbsNodesResolverService {
  readonly wbsApi = inject(HcuiWbsApi);

  constructor(
    private stateService: StateService,
    private actions$: Actions
  ) {}

  resolve(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Observable<boolean> {
    return combineLatest([this.stateService.customerForest$, this.stateService.estimateWbsTrees$]).pipe(
      take(1),
      filter(([customerForest]) => customerForest != null),
      switchMap(([customerForest, estimateWbsTrees]) => {
        const treeIds = estimateWbsTrees.map((tree) => tree.id);
        // Check if all trees are already loaded
        if (this.wbsApi.wbsTreesLoadedForCustomerForestId(customerForest, treeIds)) {
          return of(true);
        }

        let treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = [];

        treeInformationList = estimateWbsTrees.map(
          (estimateTree) =>
            <{ forestId: string; treeId: string; deletedNodes: boolean }>{
              forestId: customerForest,
              treeId: estimateTree.id,
              deletedNodes: true,
            }
        );

        this.stateService.loadNodes(treeInformationList);

        const success$ = this.actions$.pipe(
          ofType(WbsActions.loadNodesSuccess),
          switchMap(() => this.stateService.nodesLoaded$),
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
