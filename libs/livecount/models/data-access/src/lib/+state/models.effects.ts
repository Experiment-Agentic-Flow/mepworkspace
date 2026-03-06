import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, concatMap, delay, filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { concat, merge, Observable, of } from 'rxjs';
import { Model3D, Template } from '@hcworkspace/livecount/models/model';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { MODELS_TEMPLATE_APP_SETTING_KEY } from './models.reducer';
import { CustomerApi, LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import {
  createSignalRHub,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { DeleteModelsStatus } from '../models/delete-models-status.model';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
};

@Injectable()
export class ModelsEffects {
  constructor(
    private actions$: Actions,
    private modelsService: ModelsService,
    private applicationSettingsGroupService: ApplicationSettingsGroupService,
    @Inject(ENVIRONMENT_APPLICATION_ID) private applicationId: string,
    private readonly licenseApi: LicenseApi,
    private readonly estimatesApi: EstimatesApi,
    private readonly authenticateApi: AuthenticateApi,
    private readonly customerApi: CustomerApi,
    @Inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI) private model3DQuantityTakeoffBaseURI: string
  ) {}

  private getDeleteModelsGroupId(): string {
    return `${this.customerApi.selectedCustomerId()}_${this.authenticateApi.userId()}_${this.estimatesApi.selectedEstimateId()}_DELETE_MODELS`;
  }

  private getDeleteModelsHub(): any {
    const groupId = this.getDeleteModelsGroupId();
    return {
      url: `${this.model3DQuantityTakeoffBaseURI}/deletemodelshub?groupId=${groupId}`,
      hubName: 'DeleteModelsHub',
    };
  }

  loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      switchMap((_action) => {
        return this.modelsService.loadModels(_action.estimateId, _action.includeFileDownloadURL).pipe(
          map((models) => {
            return ModelsActions.modelsLoaded({ models });
          }),
          catchError((error) => {
            return of(ModelsActions.modelsLoadError(error));
          })
        );
      })
    )
  );

  deleteModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.deleteModels),
      switchMap((_action) => {
        return this.modelsService
          .deleteModels(this.estimatesApi.selectedEstimateId(), this.getDeleteModelsGroupId(), _action.modelIds)
          .pipe(
            map(() => ({ type: 'NO_ACTION' })),
            catchError((error) => {
              return of(ModelsActions.deleteModelsFailure({ error }));
            })
          );
      })
    )
  );

  createDeleteModelsConnection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.createDeleteModelsSignalRConnection),
      switchMap(() => {
        const hub = {
          ...this.getDeleteModelsHub(),
          automaticReconnect: true,
        };
        return of(ngrxSignalr.createSignalRHub(hub));
      })
    )
  );

  disconnectDeleteModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.disconnectDeleteModelsSignalR),
      switchMap(() => {
        return of(ngrxSignalr.stopSignalRHub(this.getDeleteModelsHub()));
      })
    )
  );

  listenToDeleteModelsEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ngrxSignalr.signalrHubUnstarted),
      filter((action) => action.hubName === this.getDeleteModelsHub().hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onDeleteModelsSuccess$ = hub.on(DeleteModelsStatus.DeleteModelsSuccess).pipe(
          map((value: string[]) => {
            return ModelsActions.deleteModelsSuccess({ modelIds: value });
          })
        );

        const onDeleteModelsFailure$ = hub.on(DeleteModelsStatus.DeleteModelsFailure).pipe(
          map((error: string) => {
            return ModelsActions.deleteModelsFailure({ error });
          })
        );

        return merge(onDeleteModelsSuccess$, onDeleteModelsFailure$, of(ngrxSignalr.startSignalRHub(hub)));
      })
    )
  );

  add3DModelAndTakeoffItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.addModel),
      concatMap((_action) => {
        const model = _action.model;
        return this.modelsService.addModel(model).pipe(
          concatMap((addModelResponse) => {
            const isSuccess = addModelResponse != null;
            const addSuccessAction = ModelsActions.addModelSuccess({ isSuccess, model: addModelResponse });

            // If model already converted, clear progress after showing 100%
            if (addModelResponse?.isModelConverted === true) {
              return concat(
                of(addSuccessAction),
                of(ModelsActions.updateModelConversionInProgress({ percentage: undefined })).pipe(delay(50))
              );
            }

            return of(addSuccessAction);
          }),
          catchError((error) => {
            return of(ModelsActions.addModelError(error));
          })
        );
      })
    )
  );

  updateModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.updateModels),
      concatMap((_action) => {
        return this.modelsService.updateModels(_action.update3DModelsRequest).pipe(
          map((isSuccess) => {
            if (isSuccess) {
              return ModelsActions.updateModelsSuccess({ update3DModelsRequest: _action.update3DModelsRequest });
            }
          }),
          catchError((error) => {
            return of(ModelsActions.updateModelsError(error));
          })
        );
      })
    )
  );

  private readonly templateGroupKey$: Observable<string> = this.licenseApi.licenseAccountId$.pipe(
    filter((customerId) => Boolean(customerId)),
    map((customerId) => `${customerId}.${this.applicationId}.${MODELS_TEMPLATE_APP_SETTING_KEY}`)
  );

  saveTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.saveTemplate),
      withLatestFrom(this.templateGroupKey$),
      switchMap(([action, groupKey]) =>
        this.applicationSettingsGroupService
          .saveApplicationSettingsGroup(groupKey, mapTemplateToSettingsGroup(action.template))
          .pipe(
            map((response) => ModelsActions.saveTemplateSuccess({ template: mapSettingsGroupToTemplate(response) })),
            catchError(() => of(ModelsActions.saveTemplateFailure({ template: action.template })))
          )
      )
    )
  );

  deleteTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.deleteTemplate),
      withLatestFrom(this.templateGroupKey$),
      concatMap(([action, groupKey]) =>
        this.applicationSettingsGroupService.deleteApplicationSettingById(groupKey, action.template.id).pipe(
          map((response) => {
            if (response) {
              return ModelsActions.deleteTemplateSuccess({ template: action.template });
            }
            return ModelsActions.deleteTemplateFailure({ template: action.template });
          }),
          catchError(() => of(ModelsActions.deleteTemplateFailure({ template: action.template })))
        )
      )
    )
  );

  updateTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.updateTemplate),
      withLatestFrom(this.templateGroupKey$),
      concatMap(([action, groupKey]) => {
        const templateValue = mapTemplateToSettingsGroup(action.template).value;

        return this.applicationSettingsGroupService
          .updateApplicationSettingById(groupKey, action.template.id, 'Value', templateValue)
          .pipe(
            map((response) =>
              ModelsActions.updateTemplateSuccess({
                template: mapSettingsGroupToTemplate(response),
              })
            ),
            catchError(() => of(ModelsActions.updateTemplateFailure({ template: action.template })))
          );
      })
    )
  );

  getAllTemplates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.getAllTemplates),
      withLatestFrom(this.templateGroupKey$),
      switchMap(([_, groupKey]) => this.applicationSettingsGroupService.getAllApplicationSettingsGroups(groupKey)),
      map((response) => ModelsActions.getAllTemplatesSuccess({ templates: response.map(mapSettingsGroupToTemplate) }))
    )
  );
}

//#region Helper Functions
export function mapSettingsGroupToTemplate(settingsGroup: ApplicationSettingsGroup): Template {
  return {
    id: settingsGroup.id,
    name: settingsGroup.settingName,
    itemTypes: settingsGroup.value.itemTypes,
    modelProperties: settingsGroup.value.modelProperties,
    quantityMappings: settingsGroup.value.quantityMappings,
    groupProperties: settingsGroup.value.groupProperties,
  };
}

export function mapTemplateToSettingsGroup(template: Template): ApplicationSettingsGroup {
  return {
    id: template.id,
    settingName: template.name,
    value: {
      itemTypes: template.itemTypes,
      modelProperties: template.modelProperties,
      quantityMappings: template.quantityMappings,
      groupProperties: template.groupProperties,
    },
  };
}
//#endregion
