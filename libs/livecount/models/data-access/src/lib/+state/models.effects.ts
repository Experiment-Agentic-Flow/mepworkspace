import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Model3D, PsetParams } from '@hcworkspace/livecount/models/model';

@Injectable() //implements OnInitEffects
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
  //// This action should be removed when implementing add models
  createDefinitionSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.createDefinitionSuccess),
      switchMap((_action) => {
        /** Mock Data to be removed**/
        let model: Model3D = {
          id: 'id1',
          name: '3DModel1',
          thumbnailPath: 'mode1.png',
          status: '1',
          createdDate: '21/06/23',
          estimateId: _action.psetParams.estimateId,
          projectId: _action.psetParams.projectId,
          customerId: _action.psetParams.customerId,
        };
        return of(ModelsActions.addModel({ model }));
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

  addModelSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.addModelSuccess),
      switchMap((_action) => {
        let psetParams: PsetParams = {
          estimateId: _action.model.estimateId,
          projectId: _action.model.projectId,
          customerId: _action.model.customerId,
        };
        return of(ModelsActions.loadModels({ psetParams }));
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
            if (error.status === 404) {
              let psetParams: PsetParams = {
                estimateId: _action.model.estimateId,
                projectId: _action.model.projectId,
                customerId: _action.model.customerId,
              };
              return of(ModelsActions.createLibrary({ psetParams }));
            }
            return of(ModelsActions.updateModelError(error));
          })
        );
      })
    )
  );

  updateModelSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.updateModelSuccess),
      switchMap((_action) => {
        let psetParams: PsetParams = {
          estimateId: _action.model.estimateId,
          projectId: _action.model.projectId,
          customerId: _action.model.customerId,
        };
        return of(ModelsActions.loadModels({ psetParams }));
      })
    )
  );

  constructor(private actions$: Actions, private modelsService: ModelsService) {}
}
