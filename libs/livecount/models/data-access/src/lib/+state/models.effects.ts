import { Inject, inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, concatMap, map, switchMap, take } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Model3D, PropertyInfo, Template } from '@hcworkspace/livecount/models/model';
import {
  ApplicationSettingsGroup,
  ApplicationSettingsGroupService,
} from '@hcworkspace/shared/platform/application-settings-group/data-access';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { MODELS_FEATURE_KEY } from './models.reducer';
import { ENVIRONMENT_APPLICATION_ID } from '@hcworkspace/shared/platform/tokens';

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
        let properties: PropertyInfo[] = [];
        psetDefinition.items.forEach((pset) => {
          pset.props.forEach((prop) => {
            let id = prop.name + ',' + pset.name;
            let propName = prop.name;
            let setName = pset.name;
            let type = prop.type;
            let property: PropertyInfo = { id: id, name: propName, setName: setName, type: type };
            if (!properties.some((item) => item.id === property.id)) {
              properties.push(property);
            }
          });
        });
        return properties;
      })
    );
  }

  saveTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.saveTemplate),
      switchMap((_action) =>
        this.generateGroupKey().pipe(
          switchMap((groupKey) => {
            if (groupKey) {
              return this.applicationSettingsGroupService
                .saveApplicationSettingsGroup(groupKey, this.mapTemplateToSettingsGroup(_action.template))
                .pipe(
                  map((response) =>
                    ModelsActions.saveTemplateSuccess({ template: this.mapSettingsGroupToTemplate(response) })
                  )
                );
            }
          })
        )
      )
    )
  );

  getAllTemplates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.getAllTemplates),
      switchMap(() =>
        this.generateGroupKey().pipe(
          switchMap((groupKey) => {
            if (groupKey) {
              return this.applicationSettingsGroupService
                .getAllApplicationSettingsGroups(groupKey)
                .pipe(
                  map((response) =>
                    ModelsActions.getAllTemplatesSuccess({ templates: response.map(this.mapSettingsGroupToTemplate) })
                  )
                );
            }
          })
        )
      )
    )
  );

  private generateGroupKey() {
    return this.licenseApi.licenseAccountId$.pipe(
      take(1),
      map((accountId) => {
        if (accountId) {
          const customerId = accountId;
          return `${customerId}.${this.applicationId}.${MODELS_FEATURE_KEY}`;
        }
        return null;
      })
    );
  }

  constructor(
    private actions$: Actions,
    private licenseApi: LicenseApi,
    private modelsService: ModelsService,
    private applicationSettingsGroupService: ApplicationSettingsGroupService,
    @Inject(ENVIRONMENT_APPLICATION_ID) private applicationId: string
  ) {}

  //#region Helper Methods
  mapSettingsGroupToTemplate(settingsGroup: ApplicationSettingsGroup): Template {
    return {
      id: settingsGroup.id,
      name: settingsGroup.settingName,
      itemTypes: settingsGroup.value.itemTypes,
      modelProperties: settingsGroup.value.modelProperties,
      quantityMappings: settingsGroup.value.quantityMappings,
      groupProperties: settingsGroup.value.groupProperties,
    };
  }

  mapTemplateToSettingsGroup(template: Template): ApplicationSettingsGroup {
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
}
