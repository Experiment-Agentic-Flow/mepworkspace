import { inject, Signal } from '@angular/core';
import { combineLatest, map, merge, of, switchMap, take, tap } from 'rxjs';
import {
  TrimbleContentExplorerActions,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { FeatureFlags } from '../../../../item-library-flags';
import { ResolveFn } from '@angular/router';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

export const TrimbleContentExplorerResolver: ResolveFn<boolean> = () => {
  const trimbleContentExplorerFacade = inject(TrimbleContentExplorerFacade);
  const actions$ = inject(Actions);
  const featureFlagsApi = inject(FeatureFlagsApi);
  const featureTopazUserPricing: Signal<boolean> = featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_DEV_TopazUserPricing);

  return trimbleContentExplorerFacade.listId$.pipe(take(1),
    switchMap((listId) => {
      if (!featureTopazUserPricing() || (featureTopazUserPricing() && !!listId)) {
        return of(true); // Allow navigation if the user has no featureTopazUserPricing or the user has featureTopazUserPricing and the listId is already loaded
      } else {
        trimbleContentExplorerFacade.loadList();

        const success$ = actions$.pipe(
          ofType(TrimbleContentExplorerActions.loadListSuccess, TrimbleContentExplorerActions.createListSuccess),
          map(() => true)
        );

        const error$ = actions$.pipe(
          ofType(TrimbleContentExplorerActions.loadListFailure, TrimbleContentExplorerActions.createListFailure),
          tap((error) => {
            console.error('Error:', error); // Log the error
          }),
          map(() => false)
        );

        return merge(success$, error$).pipe(take(1));
      }
    })
  );
};
