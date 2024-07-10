import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { Observable, forkJoin, of } from 'rxjs';
import { Model3D, PropertyInfo } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from './models.facade';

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
        return this.modelsService.addModelAndTakeoffItems(_action.model).pipe(
          map((isSuccess) => {
            return ModelsActions.addModelSuccess({ isSuccess });
          }),
          catchError((error) => {
            return of(ModelsActions.addModelError(error));
          })
        );
      })
    )
  );

  modelsListUpdated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.modelsLoaded, ModelsActions.addModelSuccess, ModelsActions.deleteModelSuccess),
      withLatestFrom(this.modelsFacade.models$),
      switchMap(([_action, models]) => {
        return of(ModelsActions.loadColumnOptions({ estimateId: models[0]?.estimateId }));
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
