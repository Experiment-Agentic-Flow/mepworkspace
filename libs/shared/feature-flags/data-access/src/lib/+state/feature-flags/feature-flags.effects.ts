import { Injectable } from "@angular/core";
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, concatMap, forkJoin, map, of } from "rxjs";
import { MepFeatureService } from "../../services/feature-flags.service";
import * as FeatureFlagsActions from './feature-flags.actions';

@Injectable()
export class FeatureFlagsEffects {
  constructor(
    private actions$: Actions,
    private featureFlagsService: MepFeatureService,
  ) { }

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadInitialFeatureFlags),
      concatMap((action) =>
        this.featureFlagsService.requestFeatureFlags().pipe(
          map((data) => {
            let featureFlagsData: FeatureFlagsData.FeatureToggleData;
            const featureFlags = { ...featureFlagsData };
            data.forEach((item) => {
              if (!action.applicationSpecificFeatureFlags){
                featureFlags[item] = true;
              }
              else if (action.applicationSpecificFeatureFlags.includes(item)) {
                featureFlags[item] = true;
              }
            });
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
            let featureFlagsData: FeatureFlagsData.FeatureToggleData;
            const featureFlags = { ...featureFlagsData };
            data.forEach((item) => {
              if (!action.applicationSpecificFeatureFlags){
                featureFlags[item] = true;
              }
              else if (action.applicationSpecificFeatureFlags.includes(item)) {
                featureFlags[item] = true;
              }
            });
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
            let featureFlagsData: FeatureFlagsData.FeatureToggleData;
            const featureFlags = { ...featureFlagsData };
            flagsArrays.forEach((flags) => {
              flags.forEach((flag) => {
                if (!action.applicationSpecificFeatureFlags){
                  featureFlags[flag] = true;
                }
                else if (action.applicationSpecificFeatureFlags.includes(flag)) {
                  featureFlags[flag] = true;
                }
              });
            });
            return FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: featureFlags });
          })
        );
      })
    )
  );
}
