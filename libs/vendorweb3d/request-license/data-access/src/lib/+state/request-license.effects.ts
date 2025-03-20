import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import * as RequestLicenseActions from './request-license.actions';
import { map, withLatestFrom } from 'rxjs';
import { initialState, REQUEST_LICENSE_FEATURE_KEY, RequestLicenseState } from './request-license.reducer';
import { StateRestoreService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Injectable()
export class Vendorweb3dRequestLicenseEffects {
  constructor(
    protected actions$: Actions,
    protected stateRestoreService: StateRestoreService,
    protected store: Store<{ requestLicense: RequestLicenseState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: RequestLicenseActions.requestedLicenseEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RequestLicenseActions.requestedLicenseEffectsInit),
      withLatestFrom(this.store.select(REQUEST_LICENSE_FEATURE_KEY)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return RequestLicenseActions.updateRequestedLicenseState({ restoredState });
      })
    )
  );
}
