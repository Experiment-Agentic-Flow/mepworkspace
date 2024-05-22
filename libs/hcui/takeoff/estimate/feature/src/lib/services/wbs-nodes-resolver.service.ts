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
    combineLatest([this.stateService.customerForest$, this.stateService.estimateWbsTrees$])
      .pipe(
        take(1),
        filter(
          ([customerForest]) => customerForest != null
        )
      )
      .subscribe(([customerForest, estimateWbsTrees]) => {
        let treeInformationList: { forestId: string; treeId: string; deletedNodes: boolean }[] = [];

          treeInformationList = estimateWbsTrees.map(
            (estimateTree) =>
              <{ forestId: string; treeId: string; deletedNodes: boolean }>{
                forestId: customerForest,
                treeId: estimateTree.id,
                deletedNodes: true,
              }
          );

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
