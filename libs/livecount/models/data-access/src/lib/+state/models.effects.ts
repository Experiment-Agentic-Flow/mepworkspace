import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { ModelsFacade } from './models.facade';

@Injectable()
export class ModelsEffects {
  loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      switchMap((_action) => {
        return this.modelsService.loadModels(_action.estimateId).pipe(
          map((models) => {
            console.log('models', models);
            return ModelsActions.modelsLoaded({ models });
          }),
          catchError((error) => {
            return of(ModelsActions.modelsLoadError(error));
          })
        );
      })
    )
  );

  //TODO: update model should be implemented in the model service
  // updateModel$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(ModelsActions.updateModel),
  //     concatMap((_action) => {
  //       return this.modelsService.addOrUpdateModel(_action.model).pipe(
  //         map((model) => {
  //           return ModelsActions.updateModelSuccess({ model: _action.model });
  //         }),
  //         catchError((error) => {
  //           return of(ModelsActions.updateModelError(error));
  //         })
  //       );
  //     })
  //   )
  // );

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
        if (models.length > 0) {
          return of(ModelsActions.loadColumnOptions({ estimateId: models[0].estimateId }));
        }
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
  
  private modelProperties(modelId: string): Observable<string[]> {
    return this.modelsService.loadModelProperties(modelId).pipe(
      // use map to transform the properties array into a string array
      map((properties) => {
        let propertiesNames: string[] = [];
        properties.items.forEach((psets) => {
          psets.props.forEach((property) => {
            let value = property.name + ',' + psets.name;
            if (!propertiesNames.includes(value)) {
              propertiesNames.push(value);
            }
          });
        });
        return propertiesNames;
      })
    );
  }
  constructor(private actions$: Actions, private modelsService: ModelsService, private modelsFacade: ModelsFacade) {}
}
