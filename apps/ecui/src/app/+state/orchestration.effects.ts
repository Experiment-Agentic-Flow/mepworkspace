import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesActionTypes } from '@hcworkspace/ecui/shared/estimates/data-access';
import * as CompanySetupActions from './company-setup/company-setup.actions';
import * as CompanySetupSelectors from './company-setup/company-setup.selectors';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { userSettingsQuery } from '@hcworkspace/shared/platform/user-settings-data-access';
import * as UserSettingsActions from '@hcworkspace/shared/platform/user-settings-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { filter, map, tap, withLatestFrom } from 'rxjs/operators';
import { ROUTE_PATHS } from '../app.constants';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private store: Store,
  ) {}

  navigateToLandingPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          UserSettingsActions.LoadUserSettingsSuccess,
          CompanySetupActions.importCompleted,
          CompanySetupActions.costLibraryImportCompleted,
          CompanySetupActions.unitsImportCompleted
        ),
        withLatestFrom(
          this.store.select(userSettingsQuery.getIsUserSettingsLoaded),
          this.store.select(CompanySetupSelectors.selectImportCompleted)
        ),
        filter(([_, isUserSettingsLoaded, isCompanySetupCompleted]) => isUserSettingsLoaded && isCompanySetupCompleted),
        tap(() => {
          this.router.navigate([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );

  selectOrCreateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.SelectEstimate, EstimatesActionTypes.EstimateCreated),
      map(() => {
        return LayersActions.initializeEstimateTree();
      })
    )
  );
}
