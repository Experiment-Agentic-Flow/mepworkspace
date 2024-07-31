import { Injectable } from '@angular/core';
import { combineLatest, map, merge, of, switchMap, take, throwError } from 'rxjs';
import {
  TrimbleContentExplorerActions,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { flags } from '../../../../flags';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerResolver {
  constructor(
    private trimbleContentExplorerFacade: TrimbleContentExplorerFacade,
    private licenseApi: LicenseApi,
    private actions$: Actions
  ) {}

  resolve() {
    return combineLatest([
      this.trimbleContentExplorerFacade.listId$,
      this.licenseApi.getFeatureFlagStatus(flags.TruEst_DEV_TopazUserPricing),
    ]).pipe(
      take(1),
      switchMap(([listId, featureTopazUserPricing]) => {
        if (!featureTopazUserPricing || (featureTopazUserPricing && !!listId)) {
          return of(true); // Allow navigation if the user has no featureTopazUserPricing or the user has featureTopazUserPricing and the listId is already loaded
        } else {
          this.trimbleContentExplorerFacade.loadList();

          const success$ = this.actions$.pipe(
            ofType(TrimbleContentExplorerActions.loadListSuccess, TrimbleContentExplorerActions.createListSuccess),
            map(() => true)
          );

          const error$ = this.actions$.pipe(
            ofType(TrimbleContentExplorerActions.loadListFailure, TrimbleContentExplorerActions.createListFailure),
            switchMap((error) => throwError(() => error))
          );

          return merge(success$, error$).pipe(take(1));
        }
      })
    );
  }
}
