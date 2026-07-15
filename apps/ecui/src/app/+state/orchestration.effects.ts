import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesActionTypes } from '@hcworkspace/ecui/shared/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as CompanySetupSelectors from './company-setup/company-setup.selectors';
import * as ApplicationSettingsActions from '@hcworkspace/shared/application-settings/data-access';
import { applicationSettingsQuery } from '@hcworkspace/shared/application-settings/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import * as UserSettingsActions from '@hcworkspace/shared/platform/user-settings-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { combineLatest } from 'rxjs';
import { filter, map, mergeMap, switchMap, take, takeUntil, tap, withLatestFrom } from 'rxjs/operators';
import { ROUTE_PATHS } from '../app.constants';
import * as OrchestrationActions from './orchestration.actions';

@Injectable()
export class OrchestrationEffects {
  private readonly licenseFacade = inject(LicenseFacade);

  constructor(
    private actions$: Actions,
    private router: Router,
    private store: Store,
  ) {}

  fetchFlagsByRegionAndCustomerId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ApplicationSettingsActions.loadApplicationSettingsSuccess,
        ApplicationSettingsActions.saveApplicationSettingsSuccess
      ),
      withLatestFrom(this.licenseFacade.license$),
      mergeMap(([action, license]) => [
        OrchestrationActions.sendGainsightInfo(),
        FeatureFlagsActions.loadFeatureFlagsByGroups({
          groups: [action.applicationSettings.region, license?.accountId],
          applicationSpecificFeatureFlags: null,
        }),
        ApplicationSettingsActions.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
      ])
    )
  );

  // Navigates to the landing page once a full startup cycle has completed successfully.
  // `loadInitialFeatureFlagsSuccess` is the starting gun for a cycle; `switchMap` cancels any
  // in-flight cycle when a new one begins (e.g. the user switches customer), which prevents
  // stale readiness signals from a previous customer triggering navigation.
  // The `combineLatest` acts as a gate that fires exactly once, only after all four readiness
  // signals of the current cycle are present:
  //   1. user settings resolved (success OR failure — a failure still means "done loading"),
  //   2. regional feature flags loaded (`loadFeatureFlagsByGroupSuccess`, distinct from the
  //      initial flags that trigger this effect),
  //   3. company setup import completed,
  //   4. a valid region is set.
  // Each source is bounded by `take(1)` (selectors also `filter(Boolean)`), so `combineLatest`
  // completes right after emitting — guaranteeing a single `navigateToHome` per cycle. The
  // `takeUntil` aborts the cycle without navigating if any startup failure occurs first.
  navigateToLandingPage$ = createEffect(
    () => this.actions$.pipe(
      ofType(FeatureFlagsActions.loadInitialFeatureFlagsSuccess),
      switchMap(() =>
        combineLatest([
          this.actions$.pipe(
            ofType(UserSettingsActions.LoadUserSettingsSuccess, UserSettingsActions.LoadUserSettingsFailure),
            take(1)
          ),
          this.actions$.pipe(ofType(FeatureFlagsActions.loadFeatureFlagsByGroupSuccess), take(1)),
          this.store.select(CompanySetupSelectors.selectImportCompleted).pipe(filter(Boolean), take(1)),
          this.store.select(applicationSettingsQuery.getIsValidRegion).pipe(filter(Boolean), take(1)),
        ]).pipe(
          map(() => OrchestrationActions.navigateToHome()),
          takeUntil(
            this.actions$.pipe(
              ofType(
                FeatureFlagsActions.loadFeatureFlagsFailure,
                ApplicationSettingsActions.loadApplicationSettingsFailure,
                ApplicationSettingsActions.applicationSettingsFailure
              )
            )
          )
        )
      )
    )
  );

  navigateToHome$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.navigateToHome),
      tap(() => this.router.navigate([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } })),
      map(() => ApplicationSettingsActions.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }))
    )
  );

  selectOrCreateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimatesActionTypes.SelectEstimate, EstimatesActionTypes.EstimateCreated),
      map(() => {
        return LayersActions.loadLayerNodes();
      })
    )
  );
}
