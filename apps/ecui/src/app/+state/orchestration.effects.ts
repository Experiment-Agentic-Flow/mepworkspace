import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { UserAppSettingManager } from '@hcworkspace/ecui/shared/components';
import { EstimatesActionTypes } from '@hcworkspace/ecui/shared/estimates/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as UserSettingsActions from '@hcworkspace/shared/platform/user-settings-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, take, tap } from 'rxjs/operators';
import { ROUTE_PATHS } from '../app.constants';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private userAppSettingManager: UserAppSettingManager
  ) {}

  navigateToLandingPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UserSettingsActions.LoadUserSettingsSuccess),
        tap((action: any) => {
          let selectedNavMenu: string;
          this.userAppSettingManager
            .getSettings()
            .pipe(take(1))
            .subscribe((userDataModelValue) => {
              selectedNavMenu = userDataModelValue.selectedNavMenu;
            });
          if (selectedNavMenu && selectedNavMenu !== ROUTE_PATHS.DRAWINGS) {
            this.router.navigate([selectedNavMenu]);
          } else {
            this.router.navigate([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } });
          }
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
