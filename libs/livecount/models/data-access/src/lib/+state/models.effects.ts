import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, concatMap, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Model3D, PropertyInfo, Template } from '@hcworkspace/livecount/models/model';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { MODELS_TEMPLATE_APP_SETTING_KEY } from './models.reducer';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';
import { QuantityTakeoffOPFSService } from '@hcworkspace/livecount/quantity-takeoff/data-access';

@Injectable()
export class ModelsEffects {
  loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      switchMap((_action) => {
        return this.modelsService.loadModels(_action.estimateId).pipe(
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

  getAllModelMetadataForAnEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.getAllModelMetadataForAnEstimate),
      switchMap((action) =>
        this.modelsService.getAllModelMetadataForAnEstimate(action.estimateId).pipe(
          map((allModelMetadata) =>
            ModelsActions.getAllModelMetadataForAnEstimateSuccess({
              allModelMetadata,
            })
          ),
          catchError((error) => of(ModelsActions.getAllModelMetadataForAnEstimateFailure({ error })))
        )
      )
    )
  );

  downloadConnectModelsAfterMetadata$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.getAllModelMetadataForAnEstimateSuccess),
      switchMap((action) =>
        // Download Connect Models will be triggered even if there are no models
        // but in that case, downloadConnectModels will return false
        this.quantityTakeoffOPFSService.downloadConnectModels(action.allModelMetadata).pipe(
          map((result) =>
            ModelsActions.downloadConnectModelsSuccess({
              result,
            })
          ),
          catchError((error) =>
            of(
              ModelsActions.downloadConnectModelsFailure({
                error,
              })
            )
          )
        )
      )
    )
  );

  deleteModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.deleteModel),
      concatMap((_action) => {
        return this.modelsService.deleteModel(_action.model).pipe(
          map((isDeleted) => {
            if (isDeleted) {
              return ModelsActions.deleteModelSuccess({ modelId: _action.model.id });
            }
          }),
          catchError((error) => {
            return of(ModelsActions.deleteModelError(error));
          })
        );
      })
    )
  );

  add3DModelAndTakeoffItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.addModel),
      concatMap((_action) => {
        const model = _action.model;
        return this.modelsService.addModelAndTakeoffItems(model).pipe(
          map((isSuccess) => {
            return ModelsActions.addModelSuccess({ isSuccess, model: model });
          }),
          catchError((error) => {
            return of(ModelsActions.addModelError(error));
          })
        );
      })
    )
  );

  updateModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.updateModel),
      concatMap((_action) => {
        return this.modelsService.updateModel(_action.update3DModelRequest).pipe(
          map((isSuccess) => {
            if (isSuccess) {
              return ModelsActions.updateModelSuccess({ update3DModelRequest: _action.update3DModelRequest });
            }
          }),
          catchError((error) => {
            return of(ModelsActions.updateModelError(error));
          })
        );
      })
    )
  );

  loadModelProperties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModelProperties),
      switchMap((_action) => {
        return this.modelProperties(_action.modelId).pipe(
          map((properties) => {
            return ModelsActions.modelPropertiesLoaded({ properties });
          })
        );
      })
    )
  );

  private modelProperties(modelId: string): Observable<PropertyInfo[]> {
    return this.modelsService.loadModelProperties(modelId).pipe(
      map((psetDefinition) => {
        const properties = new Map<string, PropertyInfo>();
        psetDefinition.items.forEach((pset) => {
          pset.props.forEach((prop) => {
            let property: PropertyInfo = {
              id: `${prop.name},${pset.name}`,
              name: prop.name,
              setName: pset.name,
              type: prop.type,
            };
            properties.set(property.id, property);
          });
        });
        return Array.from(properties.values());
      })
    );
  }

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

  constructor(
    private actions$: Actions,
    private modelsService: ModelsService,
    private quantityTakeoffOPFSService: QuantityTakeoffOPFSService,
    private applicationSettingsGroupService: ApplicationSettingsGroupService,
    @Inject(ENVIRONMENT_APPLICATION_ID) private applicationId: string,
    private readonly licenseApi: LicenseApi
  ) {}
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
