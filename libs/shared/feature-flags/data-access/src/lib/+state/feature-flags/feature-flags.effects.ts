import { Injectable } from '@angular/core';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, concatMap, forkJoin, map, of } from 'rxjs';
import { MepFeatureService } from '../../services/feature-flags.service';
import * as FeatureFlagsActions from './feature-flags.actions';

@Injectable()
export class FeatureFlagsEffects {
  constructor(
    private actions$: Actions,
    private featureFlagsService: MepFeatureService
  ) {}

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadInitialFeatureFlags),
      concatMap((action) =>
        this.featureFlagsService.requestFeatureFlags().pipe(
          map((data) => {
            let featureFlags: any;
            //seperate existing feature flag code from new application Specific Feature Flags
            if (!action.applicationSpecificFeatureFlags || action.applicationSpecificFeatureFlags.length === 0) {
              featureFlags = { ...FeatureFlagsData.initialFeatureData };
              data.forEach((item) => {
                featureFlags[item] = true;
              });
            } else {
              featureFlags = { ...FeatureFlagsData.FeatureToggleData };
              data.forEach((item) => {
                if (action.applicationSpecificFeatureFlags.includes(item)) {
                  featureFlags[item] = true;
                }
              });
            }
            return FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: featureFlags });
          }),
          catchError((error) => of(FeatureFlagsActions.loadFeatureFlagsFailure(error)))
        )
      )
    )
  );

  loadFeatureFlagsByGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadFeatureFlagsByGroup),
      concatMap((action) =>
        this.featureFlagsService.getFeatureFlagsByGroup(action.region).pipe(
          map((data) => {
            let featureFlags: any;
            //seperate existing feature flag code from new application Specific Feature Flags
            if (!action.applicationSpecificFeatureFlags || action.applicationSpecificFeatureFlags.length === 0) {
              featureFlags = { ...FeatureFlagsData.initialFeatureData };
              data.forEach((item) => {
                featureFlags[item] = true;
              });
            } else {
              featureFlags = { ...FeatureFlagsData.FeatureToggleData };
              data.forEach((item) => {
                if (action.applicationSpecificFeatureFlags.includes(item)) {
                  featureFlags[item] = true;
                }
              });
            }
            return FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: featureFlags });
          }),
          catchError((error) => of(FeatureFlagsActions.loadFeatureFlagsFailure(error)))
        )
      )
    )
  );

  loadFeatureFlagsByGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadFeatureFlagsByGroups),
      concatMap((action) => {
        const results = action.groups.map((group) => this.featureFlagsService.getFeatureFlagsByGroup(group));
        const joinedResults = forkJoin(results);
        return joinedResults.pipe(
          map((flagsArrays) => {
            let featureFlags: any;
            //seperate existing feature flag code from new application Specific Feature Flags
            if (!action.applicationSpecificFeatureFlags || action.applicationSpecificFeatureFlags.length === 0) {
              featureFlags = { ...FeatureFlagsData.initialFeatureData };
              flagsArrays.forEach((flags) => {
                flags.forEach((flag) => {
                  featureFlags[flag] = true;
                });
              });
            } else {
              featureFlags = { ...FeatureFlagsData.FeatureToggleData };
              flagsArrays.forEach((flags) => {
                flags.forEach((flag) => {
                  if (action.applicationSpecificFeatureFlags.includes(flag)) {
                    featureFlags[flag] = true;
                  }
                });
              });
            }
            return FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: featureFlags });
          })
        );
      })
    )
  );
}
