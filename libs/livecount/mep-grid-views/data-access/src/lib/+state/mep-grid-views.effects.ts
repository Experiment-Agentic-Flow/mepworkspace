import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { switchMap, catchError, filter, tap, delay } from 'rxjs/operators';
import * as MepGridViewsActions from './mep-grid-views.actions';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { USER_SELECTED_VIEW, View } from '@hcworkspace/livecount/mep-grid-views/model';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
@Injectable()
export class MepGridViewsEffects {
  constructor(
    private actions$: Actions,
    private applicationSettingsGroupService: ApplicationSettingsGroupService,
    private sessionStorage: SessionStorageService,
    private toastService: MepToastService
  ) {}

  getAllMepGridViews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.getAllMepGridViews),
      switchMap((action) => {
        return this.applicationSettingsGroupService.getAllApplicationSettingsGroups(action.groupKey).pipe(
          switchMap((data) => {
            let views: View[] = data.map((group) => this.settingsGroupToView(group));
            return of(MepGridViewsActions.getAllMepGridViewsSuccess({ views }));
          }),
          catchError((error) => {
            return of(MepGridViewsActions.getAllMepGridViewsFailure({ error }));
          })
        );
      })
    )
  );

  setSelectedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.getAllMepGridViewsSuccess),
      filter(({ views }) => views.length > 0),
      switchMap((action) => {
        const viewNameFromSession = this.sessionStorage.get(USER_SELECTED_VIEW);
        const viewFromSession = action.views.find((view) => view.name === viewNameFromSession);
        const defaultView = action.views.find((view) => view.isDefaultView);
        return of(MepGridViewsActions.setSelectedView({ view: viewFromSession ?? defaultView ?? action.views[0] }));
      })
    )
  );

  clearCreatedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.saveMepGridViewSuccess),
      delay(500),
      switchMap(() => of(MepGridViewsActions.clearCreatedView()))
    )
  );

  saveMepGridView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepGridViewsActions.saveMepGridView),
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
          switchMap((data) => {
            return of(MepGridViewsActions.deleteMepGridViewSuccess({ deletedViewId: action.id }));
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
      hiddenColumnsInfo: settingsGroup.value.hiddenColumnsInfo
    };
  }

  viewToSettingsGroup(view: View): ApplicationSettingsGroup {
    return {
      id: view.id,
      settingName: view.name,
      value: { gridConfig: view.gridConfig, hiddenColumnsInfo: view.hiddenColumnsInfo },
    };
  }
  //#endregion
}
