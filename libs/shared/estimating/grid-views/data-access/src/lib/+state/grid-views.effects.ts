import { Inject, Injectable, Optional } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { combineLatest, of } from 'rxjs';
import { switchMap, catchError, filter, withLatestFrom, map, mergeMap, take } from 'rxjs/operators';
import { GRID_VIEWS_CONFIG, GridViewsConfig } from '../config/grid-views.config';
import * as GridViewsActions from './grid-views.actions';
import * as GridViewsSelectors from './grid-views.selectors';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { USER_SELECTED_VIEW, View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Store } from '@ngrx/store';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { GRID_VIEWS_FEATURE_KEY } from './grid-views.reducer';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';

@Injectable()
export class GridViewsEffects {
  viewSettingsGroupKey: string;
  constructor(
    private actions$: Actions,
    private applicationSettingsGroupService: ApplicationSettingsGroupService,
    @Inject(ENVIRONMENT_APPLICATION_ID) private applicationId: string,
    private readonly licenseApi: LicenseApi,
    private readonly authenticateApi: AuthenticateApi,
    @Optional() private readonly estimateApi: EstimatesApi,
    private sessionStorage: SessionStorageService,
    private readonly store: Store,
    @Inject(GRID_VIEWS_CONFIG) private readonly config: GridViewsConfig
  ) {
    if (this.config.saveScope === 'user') {
      combineLatest([this.authenticateApi.userId$, this.licenseApi.licenseAccountId$])
        .pipe(
          map(([userId, customerId]) => {
            if (customerId && userId) {
              return `${customerId}.${this.applicationId}.${userId}.${GRID_VIEWS_FEATURE_KEY}`;
            }
            return undefined;
          }),
          filter(Boolean)
        )
        .subscribe((key) => {
          this.viewSettingsGroupKey = key;
        });
    } else {
      this.estimateApi.selectedEstimateId$
        .pipe(
          withLatestFrom(this.authenticateApi.userId$, this.licenseApi.licenseAccountId$),
          map(([estimateId, userId, customerId]) => {
            if (customerId && userId && estimateId) {
              return `${customerId}.${this.applicationId}.${userId}.${estimateId}.${GRID_VIEWS_FEATURE_KEY}`;
            }
            return undefined;
          }),
          filter(Boolean)
        )
        .subscribe((viewSettingsGroupKey) => {
          this.viewSettingsGroupKey = viewSettingsGroupKey;
        });
    }
  }

  getAllMepGridViews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.getAllMepGridViews),
      switchMap((action) => {
        return this.applicationSettingsGroupService.getAllApplicationSettingsGroups(this.viewSettingsGroupKey).pipe(
          map((data) => data.map((group) => this.settingsGroupToView(group)).filter((view) => !view.isDefaultView)),
          switchMap((views) => of(GridViewsActions.getAllMepGridViewsSuccess({ views }))),
          catchError((error) => of(GridViewsActions.getAllMepGridViewsFailure({ error })))
        );
      })
    )
  );

  setSelectedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.getAllMepGridViewsSuccess),
      switchMap((action) =>
        this.store.select(GridViewsSelectors.getDefaultView).pipe(
          take(1),
          mergeMap((defaultView) => {
            const viewNameFromSession = this.sessionStorage.get(USER_SELECTED_VIEW);
            const viewFromSession = action.views.find((view) => view.name === viewNameFromSession);
            return of(GridViewsActions.setSelectedView({ view: viewFromSession ?? defaultView ?? action.views[0] }));
          })
        )
      )
    )
  );

  saveMepGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.saveMepGridView),
      filter((action) => !action.view?.isDefaultView),
      switchMap((action) => {
        return this.applicationSettingsGroupService
          .saveApplicationSettingsGroup(this.viewSettingsGroupKey, this.viewToSettingsGroup(action.view))
          .pipe(
            switchMap((data: any) => {
              return of(GridViewsActions.saveMepGridViewSuccess({ view: this.settingsGroupToView(data) }));
            }),
            catchError((error) => {
              return of(GridViewsActions.saveMepGridViewFailure({ error }));
            })
          );
      })
    )
  );

  getMepGridViewById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.getMepGridViewById),
      switchMap((action) => {
        return this.applicationSettingsGroupService
          .getApplicationSettingById(this.viewSettingsGroupKey, action.id)
          .pipe(
            switchMap((data) => {
              return of(GridViewsActions.getMepGridViewByIdSuccess({ view: this.settingsGroupToView(data) }));
            }),
            catchError((error) => {
              return of(GridViewsActions.getMepGridViewByIdFailure({ error }));
            })
          );
      })
    )
  );

  updateMepGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.updateMepGridView),
      switchMap((action) => {
        return this.applicationSettingsGroupService
          .updateApplicationSettingById(this.viewSettingsGroupKey, action.id, action.propertyPath, action.value)
          .pipe(
            switchMap((data) => {
              return of(GridViewsActions.updateMepGridViewSuccess({ view: this.settingsGroupToView(data) }));
            }),
            catchError((error) => {
              return of(GridViewsActions.updateMepGridViewFailure({ error }));
            })
          );
      })
    )
  );

  deleteMepGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.deleteMepGridView),
      switchMap((action) => {
        return this.applicationSettingsGroupService
          .deleteApplicationSettingById(this.viewSettingsGroupKey, action.id)
          .pipe(
            withLatestFrom(this.store.select(GridViewsSelectors.getViewById(action.id))),
            switchMap(([_, deletedView]) => {
              return of(GridViewsActions.deleteMepGridViewSuccess({ deletedView }));
            }),
            catchError((error) => {
              return of(GridViewsActions.deleteMepGridViewFailure({ error }));
            })
          );
      })
    )
  );

  checkAppSettingsGroupExists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.checkAppSettingsGroupExists),
      switchMap((action) => {
        return this.applicationSettingsGroupService.isApplicationSettingsGroupExists(this.viewSettingsGroupKey).pipe(
          switchMap((result) => {
            return of(GridViewsActions.applicationSettingsGroupCheckSuccess({ isExists: result }));
          }),
          catchError((error) => {
            return of(GridViewsActions.applicationSettingsGroupCheckFailure({ error }));
          })
        );
      })
    )
  );

  //#region Helper Methods
  settingsGroupToView(settingsGroup: ApplicationSettingsGroup): View {
    return {
      id: settingsGroup.id,
      name: settingsGroup.settingName,
      gridConfig: settingsGroup.value.gridConfig,
      isDefaultView: settingsGroup.value.isDefaultView,
      inactiveColumnsInfo: settingsGroup.value.inactiveColumnsInfo || [],
    };
  }

  viewToSettingsGroup(view: View): ApplicationSettingsGroup {
    return {
      id: view.id,
      settingName: view.name,
      value: { gridConfig: view.gridConfig, hiddenColumnsInfo: view.inactiveColumnsInfo },
    };
  }
  //#endregion
}
