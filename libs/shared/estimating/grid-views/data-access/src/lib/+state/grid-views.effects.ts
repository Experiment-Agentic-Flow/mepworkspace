import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { combineLatest, EMPTY, Observable, of } from 'rxjs';
import { catchError, filter, map, mergeMap, shareReplay, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import { GRID_VIEWS_CONFIG, GRID_VIEWS_SAVE_SCOPE, GridViewsConfig } from '../config/grid-views.config';
import * as GridViewsActions from './grid-views.actions';
import * as GridViewsSelectors from './grid-views.selectors';
import {
  ApplicationSettingsGroupService,
  ApplicationSettingsGroup,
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
  private readonly GRID_VIEWS_SETTINGS_GROUP_SUFFIX = 'mepGridViews';

  private readonly actions$ = inject(Actions);
  private readonly applicationSettingsGroupService = inject(ApplicationSettingsGroupService);
  private readonly applicationId = inject<string>(ENVIRONMENT_APPLICATION_ID);
  private readonly licenseApi = inject(LicenseApi);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly estimateApi = inject(EstimatesApi, { optional: true })!;
  private readonly localStorage = inject(LocalStorageService);
  private readonly store = inject(Store);
  private readonly config = inject<GridViewsConfig>(GRID_VIEWS_CONFIG);

  constructor() {
    if (this.config.saveScope === GRID_VIEWS_SAVE_SCOPE.ESTIMATE && !this.estimateApi) {
      throw new Error(
        `GridViewsEffects: 'EstimatesApi' must be provided when saveScope is '${GRID_VIEWS_SAVE_SCOPE.ESTIMATE}'.`
      );
    }
  }

  getAllGridViews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.getAllGridViews),
      switchMap((action) =>
        this.buildViewSettingsGroupKey(action.gridId).pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService.getAllApplicationSettingsGroups(groupKey).pipe(
              map((data) => data.map((g) => this.settingsGroupToView(g)).filter((v) => !v.isDefaultView)),
              switchMap((views) => of(GridViewsActions.getAllGridViewsSuccess({ gridId: action.gridId, views }))),
              catchError((error) => of(GridViewsActions.getAllGridViewsFailure({ gridId: action.gridId, error })))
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
        combineLatest([
          this.store.select(GridViewsSelectors.getDefaultView(action.gridId)),
          this.buildSelectedViewStorageKey(action.gridId),
        ]).pipe(
          take(1),
          mergeMap(([defaultView, storageKey]) => {
            const viewNameFromStorage = this.localStorage.get<string>(storageKey);
            const viewFromStorage = action.views.find((v) => v.name === viewNameFromStorage);
            const selectedView = viewFromStorage ?? defaultView ?? action.views[0];
            return selectedView
              ? of(GridViewsActions.setSelectedView({ gridId: action.gridId, view: selectedView }))
              : EMPTY;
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
          this.buildSelectedViewStorageKey(action.gridId).pipe(
            take(1),
            tap((storageKey) => this.localStorage.set(storageKey, action.view.name))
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
        this.buildViewSettingsGroupKey(action.gridId).pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService
              .saveApplicationSettingsGroup(groupKey, this.viewToSettingsGroup(action.view))
              .pipe(
                switchMap((data: any) =>
                  of(
                    GridViewsActions.saveGridViewSuccess({
                      gridId: action.gridId,
                      view: this.settingsGroupToView(data),
                    })
                  )
                ),
                catchError((error) => of(GridViewsActions.saveGridViewFailure({ gridId: action.gridId, error })))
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
        this.buildViewSettingsGroupKey(action.gridId).pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService.getApplicationSettingById(groupKey, action.id).pipe(
              switchMap((data) =>
                of(
                  GridViewsActions.getGridViewByIdSuccess({
                    gridId: action.gridId,
                    view: this.settingsGroupToView(data),
                  })
                )
              ),
              catchError((error) => of(GridViewsActions.getGridViewByIdFailure({ gridId: action.gridId, error })))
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
        this.buildViewSettingsGroupKey(action.gridId).pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService
              .updateApplicationSettingById(groupKey, action.id, action.propertyPath, action.value)
              .pipe(
                switchMap((data) =>
                  of(
                    GridViewsActions.updateGridViewSuccess({
                      gridId: action.gridId,
                      view: this.settingsGroupToView(data),
                    })
                  )
                ),
                catchError((error) => of(GridViewsActions.updateGridViewFailure({ gridId: action.gridId, error })))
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
        this.buildViewSettingsGroupKey(action.gridId).pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService.deleteApplicationSettingById(groupKey, action.id).pipe(
              withLatestFrom(this.store.select(GridViewsSelectors.getViewById(action.gridId, action.id))),
              switchMap(([_, deletedView]) =>
                of(GridViewsActions.deleteGridViewSuccess({ gridId: action.gridId, deletedView: deletedView! }))
              ),
              catchError((error) => of(GridViewsActions.deleteGridViewFailure({ gridId: action.gridId, error })))
            )
          )
        )
      )
    )
  );

  checkAppSettingsGroupExists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GridViewsActions.checkAppSettingsGroupExists),
      switchMap((action) =>
        this.buildViewSettingsGroupKey(action.gridId).pipe(
          take(1),
          switchMap((groupKey) =>
            this.applicationSettingsGroupService.isApplicationSettingsGroupExists(groupKey).pipe(
              switchMap((result) =>
                of(GridViewsActions.applicationSettingsGroupCheckSuccess({ gridId: action.gridId, isExists: result }))
              ),
              catchError((error) =>
                of(GridViewsActions.applicationSettingsGroupCheckFailure({ gridId: action.gridId, error }))
              )
            )
          )
        )
      )
    )
  );

  // ── Private helpers ──────────────────────────────────────────────────────────
  /**
   * Builds the scoped localStorage key for persisting the selected view name.
   *  - ESTIMATE scope: keyed by estimate ID (LC3D - same estimate restores view)
   *  - USER scope:     keyed by user ID    (HCUI - user's choice survives across estimates)
   */

  private buildSelectedViewStorageKey(gridId?: string): Observable<string> {
    if (this.config.saveScope === GRID_VIEWS_SAVE_SCOPE.USER) {
      if (!gridId) {
        console.error('GridViewsEffects: gridId is required when saveScope is "user". Effect suppressed.');
        return EMPTY;
      }
      return this.authenticateApi.userId$.pipe(
        filter(Boolean),
        map((userId) => selectedViewKeyForUser(userId, gridId)),
        shareReplay(1)
      );
    }

    return this.estimateApi.selectedEstimateId$.pipe(
      filter(Boolean),
      map((estimateId) => selectedViewKeyForEstimate(estimateId, gridId)),
      shareReplay(1)
    );
  }

  private buildViewSettingsGroupKey(gridId?: string): Observable<string> {
    if (this.config.saveScope === GRID_VIEWS_SAVE_SCOPE.USER) {
      if (!gridId) {
        console.error('GridViewsEffects: gridId is required when saveScope is "user". Effect suppressed.');
        return EMPTY;
      }
      return combineLatest([this.authenticateApi.userId$, this.licenseApi.licenseAccountId$]).pipe(
        map(([userId, customerId]) => {
          if (!customerId || !userId) return undefined;
          const parts = [customerId, this.applicationId, userId, gridId];
          parts.push(this.GRID_VIEWS_SETTINGS_GROUP_SUFFIX);
          return parts.join('.');
        }),
        filter(Boolean)
      );
    }

    return this.estimateApi.selectedEstimateId$.pipe(
      withLatestFrom(this.authenticateApi.userId$, this.licenseApi.licenseAccountId$),
      map(([estimateId, userId, customerId]) => {
        if (!customerId || !userId || !estimateId) return undefined;
        const parts = [customerId, this.applicationId, userId, estimateId];
        if (gridId) parts.push(gridId);
        parts.push(this.GRID_VIEWS_SETTINGS_GROUP_SUFFIX);
        return parts.join('.');
      }),
      filter(Boolean)
    );
  }

  //#region Helper Methods
  private settingsGroupToView(settingsGroup: ApplicationSettingsGroup): View {
    return {
      id: settingsGroup.id,
      name: settingsGroup.settingName,
      gridConfig: settingsGroup.value.gridConfig,
      isDefaultView: settingsGroup.value.isDefaultView,
      inactiveColumnsInfo: settingsGroup.value.inactiveColumnsInfo || [],
    };
  }

  private viewToSettingsGroup(view: View): ApplicationSettingsGroup {
    return {
      id: view.id,
      settingName: view.name,
      value: { gridConfig: view.gridConfig, hiddenColumnsInfo: view.inactiveColumnsInfo },
    };
  }
  //#endregion
}
