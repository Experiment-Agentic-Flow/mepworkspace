import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { CloseoutActionTypes, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { combineLatest, merge, of, throwError } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

export const CostAllocationResolverService: ResolveFn<boolean> = () => {
  const actions$ = inject(Actions);
  const closeoutFacade = inject(CloseoutFacade);
  const estimatesApi = inject(EstimatesApi);
  const hcuiEstimatesApi = inject(HcuiEstimatesApi);
  const wbsApi = inject(HcuiWbsApi);

  const selectedEstimateId = estimatesApi.selectedEstimateId();
  if (!selectedEstimateId) {
    return throwError(() => new Error('No valid estimate selected.'));
  }

  const costAllocationSuccess$ = actions$.pipe(
    ofType(CloseoutActionTypes.CostAllocationLoaded),
    switchMap(() => of(true))
  );

  const costAllocationError$ = actions$.pipe(
    ofType(CloseoutActionTypes.CostAllocationLoadError),
    switchMap((error) => {
      console.error('CostAllocationResolverService: Cost Allocation failed to load', error);
      return throwError(() => error);
    })
  );

  const wbsLoaded$ = wbsApi.nodesLoaded$;
  const success$ = combineLatest([costAllocationSuccess$, wbsLoaded$]).pipe(switchMap(() => of(true)));
  closeoutFacade.loadCostAllocation(selectedEstimateId);

  const currentTrees = hcuiEstimatesApi.estimateWbsTreeList();
  const forestId = wbsApi.customerForestId();
  const treesInformation = currentTrees.map((tree) => ({
    forestId: forestId,
    treeId: tree.id,
    deletedNodes: true,
  }));

  wbsApi.loadNodes(treesInformation);

  return merge(success$, costAllocationError$).pipe(take(1));
};
