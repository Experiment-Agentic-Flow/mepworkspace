import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { Observable, forkJoin, of } from 'rxjs';
import { Model3D, PropertyInfo, PsetParams } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from './models.facade';

@Injectable()
export class ModelsEffects {
  loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      switchMap((_action) => {
        return this.modelsService.loadModels(_action.psetParams.estimateId, _action.psetParams.projectId).pipe(
          map((result) => {
            let models: Model3D[] = [];
            let psets = result.items;
            if (psets.length === 0) return ModelsActions.createDefinition({ psetParams: _action.psetParams });
            psets.forEach((pset) => {
              models.push(pset.props as Model3D);
            });
            return ModelsActions.modelsLoaded({ models });
          }),
          catchError((error) => {
            if (error.status === 404) {
              return of(ModelsActions.createLibrary({ psetParams: _action.psetParams }));
            }
            return of(ModelsActions.modelsLoadError(error));
          })
        );
      })
    )
  );

  createLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.createLibrary),
      switchMap((_action) => {
        return this.modelsService.createLibrary(_action.psetParams.projectId, _action.psetParams.customerId).pipe(
          map((data) => {
            return ModelsActions.createLibrarySuccess({ psetParams: _action.psetParams });
          }),
          catchError((error) => {
            if (error.status === 409) return of(ModelsActions.createLibrarySuccess({ psetParams: _action.psetParams }));
            return of(ModelsActions.createLibraryError(error));
          })
        );
      })
    )
  );

  createLibrarySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.createLibrarySuccess),
      switchMap((_action) => {
        return of(ModelsActions.createDefinition({ psetParams: _action.psetParams }));
      })
    )
  );

  createDefinition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.createDefinition),
      switchMap((_action) => {
        return this.modelsService.createDefinition(_action.psetParams.projectId, _action.psetParams.estimateId).pipe(
          map((data) => {
            return ModelsActions.createDefinitionSuccess({ psetParams: _action.psetParams });
          }),
          catchError((error) => {
            if (error.status === 409)
              return of(ModelsActions.createDefinitionSuccess({ psetParams: _action.psetParams }));
            return of(ModelsActions.createDefinitionError(error));
          })
        );
      })
    )
  );

  addModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.addModel),
      concatMap((_action) => {
        return this.modelsService.addOrUpdateModel(_action.model).pipe(
          map((model) => {
            return ModelsActions.addModelSuccess({ model: _action.model });
          }),
          catchError((error) => {
            if (error.status === 404) {
              let psetParams: PsetParams = {
                estimateId: _action.model.estimateId,
                projectId: _action.model.projectId,
                customerId: _action.model.customerId,
              };
              return of(ModelsActions.createLibrary({ psetParams }));
            }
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
        return this.modelsService.addOrUpdateModel(_action.model).pipe(
          map((model) => {
            return ModelsActions.updateModelSuccess({ model: _action.model });
          }),
          catchError((error) => {
            return of(ModelsActions.updateModelError(error));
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
          map((psetResponse) => {
            let model = psetResponse['props'] as Model3D;
            return ModelsActions.deleteModelSuccess({ modelId: model.id });
          }),
          catchError((error) => {
            return of(ModelsActions.deleteModelError(error));
          })
        );
      })
    )
  );

  add3DModelTakeoffItems = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.addModelSuccess),
      concatMap((_action) => {
        return this.modelsService.add3DModelTakeoffItems(_action.model).pipe(
          map((isSuccess) => {
            return ModelsActions.add3DModelTakeoffItemsSuccess({ isSuccess });
          }),
          catchError((error) => {
            return of(ModelsActions.add3DModelTakeoffItemsError(error));
          })
        );
      })
    )
  );

  modelsListUpdated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.modelsLoaded, ModelsActions.add3DModelTakeoffItemsSuccess, ModelsActions.deleteModelSuccess),
      withLatestFrom(this.modelsFacade.models$),
      switchMap(([_action, models]) => {
        return of(ModelsActions.loadColumnOptions({ estimateId: models[0].estimateId }));
      })
    )
  );

  loadColumnOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadColumnOptions),
      switchMap((_action) => {
        return this.modelsService.loadColumnOptions(_action.estimateId).pipe(
          map((columnOptions) => {
            return ModelsActions.columnOptionsLoaded({ columnOptions });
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
            if (!properties.some(item => item.id === property.id)) {
              properties.push(property);
            }
          });
        });
        return properties;
      })
    );
  }
  constructor(private actions$: Actions, private modelsService: ModelsService, private modelsFacade: ModelsFacade) {}
}
