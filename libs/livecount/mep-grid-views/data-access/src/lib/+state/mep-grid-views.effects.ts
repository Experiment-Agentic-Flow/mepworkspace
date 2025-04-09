import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { switchMap, catchError, filter, withLatestFrom, map, mergeMap, take } from 'rxjs/operators';
import * as MepGridViewsActions from './mep-grid-views.actions';
import * as MepGridViewsSelectors from './mep-grid-views.selectors';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { USER_SELECTED_VIEW, View } from '@hcworkspace/livecount/mep-grid-views/model';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { Store } from '@ngrx/store';
@Injectable()
export class MepGridViewsEffects {
  constructor(
    private actions$: Actions,
    private applicationSettingsGroupService: ApplicationSettingsGroupService,
    private sessionStorage: SessionStorageService,
    private readonly store: Store
  ) {}

  getAllMepGridViews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.getAllMepGridViews),
      switchMap((action) => {
        return this.applicationSettingsGroupService.getAllApplicationSettingsGroups(action.groupKey).pipe(
          map((data) => data.map((group) => this.settingsGroupToView(group)).filter((view) => !view.isDefaultView)),
          switchMap((views) => of(MepGridViewsActions.getAllMepGridViewsSuccess({ views }))),
          catchError((error) => of(MepGridViewsActions.getAllMepGridViewsFailure({ error })))
        );
      })
    )
  );

  setSelectedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.getAllMepGridViewsSuccess),
      switchMap((action) =>
        this.store.select(MepGridViewsSelectors.getDefaultView).pipe(
          take(1),
          mergeMap((defaultView) => {
            const viewNameFromSession = this.sessionStorage.get(USER_SELECTED_VIEW);
            const viewFromSession = action.views.find((view) => view.name === viewNameFromSession);
            return of(MepGridViewsActions.setSelectedView({ view: viewFromSession ?? defaultView ?? action.views[0] }));
          })
        )
      )
    )
  );

  saveMepGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.saveMepGridView),
      filter(action => !action.view?.isDefaultView),
      switchMap((action) => {
        return this.applicationSettingsGroupService
          .saveApplicationSettingsGroup(action.groupKey, this.viewToSettingsGroup(action.view))
          .pipe(
            switchMap((data: any) => {
              return of(MepGridViewsActions.saveMepGridViewSuccess({ view: this.settingsGroupToView(data) }));
            }),
            catchError((error) => {
              return of(MepGridViewsActions.saveMepGridViewFailure({ error }));
            })
          );
      })
    )
  );

  getMepGridViewById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.getMepGridViewById),
      switchMap((action) => {
        return this.applicationSettingsGroupService.getApplicationSettingById(action.groupKey, action.id).pipe(
          switchMap((data) => {
            return of(MepGridViewsActions.getMepGridViewByIdSuccess({ view: this.settingsGroupToView(data) }));
          }),
          catchError((error) => {
            return of(MepGridViewsActions.getMepGridViewByIdFailure({ error }));
          })
        );
      })
    )
  );

  updateMepGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.updateMepGridView),
      switchMap((action) => {
        return this.applicationSettingsGroupService
          .updateApplicationSettingById(action.groupKey, action.id, action.propertyPath, action.value)
          .pipe(
            switchMap((data) => {
              return of(MepGridViewsActions.updateMepGridViewSuccess({ view: this.settingsGroupToView(data) }));
            }),
            catchError((error) => {
              return of(MepGridViewsActions.updateMepGridViewFailure({ error }));
            })
          );
      })
    )
  );

  deleteMepGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.deleteMepGridView),
      switchMap((action) => {
        return this.applicationSettingsGroupService.deleteApplicationSettingById(action.groupKey, action.id).pipe(
          withLatestFrom(this.store.select(MepGridViewsSelectors.getViewById(action.id))),
          switchMap(([_, deletedView]) => {
            return of(MepGridViewsActions.deleteMepGridViewSuccess({ deletedView }));
          }),
          catchError((error) => {
            return of(MepGridViewsActions.deleteMepGridViewFailure({ error }));
          })
        );
      })
    )
  );

  checkIsApplicationSettingsGroupExists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.checkIsApplicationSettingsGroupExists),
      switchMap((action) => {
        return this.applicationSettingsGroupService.isApplicationSettingsGroupExists(action.groupKey).pipe(
          switchMap((data) => {
            return of(MepGridViewsActions.checkIsApplicationSettingsGroupExistsSuccess({ isExists: data }));
          }),
          catchError((error) => {
            return of(MepGridViewsActions.checkIsApplicationSettingsGroupExistsFailure({ error }));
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
