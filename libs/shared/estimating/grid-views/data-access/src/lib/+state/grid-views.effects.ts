import { Inject, Injectable, Optional } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { combineLatest, EMPTY, Observable, of } from 'rxjs';
import { switchMap, catchError, filter, withLatestFrom, map, mergeMap, shareReplay, take, tap } from 'rxjs/operators';
import { GRID_VIEWS_CONFIG, GRID_VIEWS_SAVE_SCOPE, GridViewsConfig } from '../config/grid-views.config';
import * as GridViewsActions from './grid-views.actions';
import * as GridViewsSelectors from './grid-views.selectors';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import {
  selectedViewKeyForEstimate,
  selectedViewKeyForUser,
  View,
} from '@hcworkspace/shared/estimating/grid-views/model';
import { Store } from '@ngrx/store';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';

@Injectable()
export class GridViewsEffects {
  // Must match LC existing DB GroupKey records to retrieve existing views
  private readonly GRID_VIEWS_SETTINGS_GROUP_SUFFIX = 'mepGridViews';
  private readonly viewSettingsGroupKey$: Observable<string>;
  private readonly selectedViewStorageKey$: Observable<string>;

  constructor(
    private readonly actions$: Actions,
    private readonly applicationSettingsGroupService: ApplicationSettingsGroupService,
    @Inject(ENVIRONMENT_APPLICATION_ID) private readonly applicationId: string,
    private readonly licenseApi: LicenseApi,
    private readonly authenticateApi: AuthenticateApi,
    @Optional() private readonly estimateApi: EstimatesApi,
    private readonly localStorage: LocalStorageService,
    private readonly store: Store,
    @Inject(GRID_VIEWS_CONFIG) private readonly config: GridViewsConfig
  ) {
    if (config.saveScope !== GRID_VIEWS_SAVE_SCOPE.USER && !estimateApi) {
      throw new Error(`GridViewsEffects: 'EstimatesApi' must be provided when saveScope is '${config.saveScope}'.`);
    }
    this.viewSettingsGroupKey$ = this.buildViewSettingsGroupKey();
    this.selectedViewStorageKey$ = this.buildSelectedViewStorageKey();
  }

  getAllGridViews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.getAllGridViews),
      switchMap(() =>
        this.viewSettingsGroupKey$.pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService.getAllApplicationSettingsGroups(groupKey).pipe(
              map((data) => data.map((group) => this.settingsGroupToView(group)).filter((view) => !view.isDefaultView)),
              switchMap((views) => of(GridViewsActions.getAllGridViewsSuccess({ views }))),
              catchError((error) => of(GridViewsActions.getAllGridViewsFailure({ error })))
            )
          )
        )
      )
    )
  );

  setSelectedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.getAllGridViewsSuccess),
      switchMap((action) =>
        combineLatest([this.store.select(GridViewsSelectors.getDefaultView), this.selectedViewStorageKey$]).pipe(
          take(1),
          mergeMap(([defaultView, storageKey]) => {
            const viewNameFromStorage = this.localStorage.get<string>(storageKey);
            const viewFromStorage = action.views.find((view) => view.name === viewNameFromStorage);
            const selectedView = viewFromStorage ?? defaultView ?? action.views[0];
            return selectedView ? of(GridViewsActions.setSelectedView({ view: selectedView })) : EMPTY;
          })
        )
      )
    )
  );

  persistSelectedView$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GridViewsActions.setSelectedView),
        mergeMap((action) =>
          this.selectedViewStorageKey$.pipe(
            take(1),
            tap((storageKey) => {
              this.localStorage.set(storageKey, action.view.name);
            })
          )
        )
      ),
    { dispatch: false }
  );

  saveGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.saveGridView),
      filter((action) => !action.view?.isDefaultView),
      switchMap((action) =>
        this.viewSettingsGroupKey$.pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService
              .saveApplicationSettingsGroup(groupKey, this.viewToSettingsGroup(action.view))
              .pipe(
                switchMap((data: any) =>
                  of(GridViewsActions.saveGridViewSuccess({ view: this.settingsGroupToView(data) }))
                ),
                catchError((error) => of(GridViewsActions.saveGridViewFailure({ error })))
              )
          )
        )
      )
    )
  );

  getGridViewById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.getGridViewById),
      switchMap((action) =>
        this.viewSettingsGroupKey$.pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService.getApplicationSettingById(groupKey, action.id).pipe(
              switchMap((data) =>
                of(GridViewsActions.getGridViewByIdSuccess({ view: this.settingsGroupToView(data) }))
              ),
              catchError((error) => of(GridViewsActions.getGridViewByIdFailure({ error })))
            )
          )
        )
      )
    )
  );

  updateGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.updateGridView),
      switchMap((action) =>
        this.viewSettingsGroupKey$.pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService
              .updateApplicationSettingById(groupKey, action.id, action.propertyPath, action.value)
              .pipe(
                switchMap((data) =>
                  of(GridViewsActions.updateGridViewSuccess({ view: this.settingsGroupToView(data) }))
                ),
                catchError((error) => of(GridViewsActions.updateGridViewFailure({ error })))
              )
          )
        )
      )
    )
  );

  deleteGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.deleteGridView),
      switchMap((action) =>
        this.viewSettingsGroupKey$.pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService.deleteApplicationSettingById(groupKey, action.id).pipe(
              withLatestFrom(this.store.select(GridViewsSelectors.getViewById(action.id))),
              switchMap(([_, deletedView]) => of(GridViewsActions.deleteGridViewSuccess({ deletedView }))),
              catchError((error) => of(GridViewsActions.deleteGridViewFailure({ error })))
            )
          )
        )
      )
    )
  );

  checkAppSettingsGroupExists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.checkAppSettingsGroupExists),
      switchMap(() =>
        this.viewSettingsGroupKey$.pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService.isApplicationSettingsGroupExists(groupKey).pipe(
              switchMap((result) => of(GridViewsActions.applicationSettingsGroupCheckSuccess({ isExists: result }))),
              catchError((error) => of(GridViewsActions.applicationSettingsGroupCheckFailure({ error })))
            )
          )
        )
      )
    )
  );

  /**
   * Builds the scoped localStorage key for persisting the selected view name.
   *  - ESTIMATE scope: keyed by estimate ID (LC3D - same estimate restores view)
   *  - USER scope:     keyed by user ID    (HCUI - user's choice survives across estimates)
   */
  private buildSelectedViewStorageKey(): Observable<string> {
    if (this.config.saveScope === GRID_VIEWS_SAVE_SCOPE.USER) {
      return this.authenticateApi.userId$.pipe(
        filter(Boolean),
        map((userId) => selectedViewKeyForUser(userId)),
        shareReplay(1)
      );
    }

    return this.estimateApi.selectedEstimateId$.pipe(
      filter(Boolean),
      map((estimateId) => selectedViewKeyForEstimate(estimateId)),
      shareReplay(1)
    );
  }

  private buildViewSettingsGroupKey(): Observable<string> {
    if (this.config.saveScope === GRID_VIEWS_SAVE_SCOPE.USER) {
      return combineLatest([this.authenticateApi.userId$, this.licenseApi.licenseAccountId$]).pipe(
        map(([userId, customerId]) =>
          customerId && userId
            ? `${customerId}.${this.applicationId}.${userId}.${this.GRID_VIEWS_SETTINGS_GROUP_SUFFIX}`
            : undefined
        ),
        filter(Boolean)
      );
    }

    return this.estimateApi.selectedEstimateId$.pipe(
      withLatestFrom(this.authenticateApi.userId$, this.licenseApi.licenseAccountId$),
      map(([estimateId, userId, customerId]) =>
        customerId && userId && estimateId
          ? `${customerId}.${this.applicationId}.${userId}.${estimateId}.${this.GRID_VIEWS_SETTINGS_GROUP_SUFFIX}`
          : undefined
      ),
      filter(Boolean)
    );
  }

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
