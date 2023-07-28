import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { ModelsStateService } from '../application-services/models-state.service';

@Injectable() //implements OnInitEffects
export class ModelsEffects {
  loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      withLatestFrom(
        this.stateService.customerId$,
        this.stateService.selectedProjectId$,
        this.stateService.selectedEstimateId$
      ),
      switchMap(([_action, customerId, projectId, estimateId]) => {
        return this.modelsService.loadModels(_action.estimateId, projectId).pipe(
          map((result) => {
            let models: Model3D[] = [];
            let psets = result.items;
            if (psets.length === 0) return ModelsActions.createDefinition({ projectId, estimateId });
            psets.forEach((pset) => {
              models.push(pset.props as Model3D);
            });
            return ModelsActions.modelsLoaded({ models });
          }),
          catchError((error) => {
            if (error.status === 404) {
              return of(ModelsActions.createLibrary({ projectId, customerId }));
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
      withLatestFrom(this.stateService.selectedEstimateId$, this.stateService.selectedProjectId$),
      switchMap(([_action, estimateId, projectId]) => {
        return this.modelsService.createLibrary(_action.projectId, _action.customerId).pipe(
          map((data) => {
            return ModelsActions.createLibrarySuccess();
          }),
          catchError((error) => {
            if (error.status === 409) return of(ModelsActions.createLibrarySuccess());
            return of(ModelsActions.createLibraryError(error));
          })
        );
      })
    )
  );
  createLibrarySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.createLibrarySuccess),
      withLatestFrom(this.stateService.selectedEstimateId$, this.stateService.selectedProjectId$),
      switchMap(([_action, estimateId, projectId]) => {
        return of(ModelsActions.createDefinition({ projectId, estimateId }));
      })
    )
  );

  createDefinition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.createDefinition),
      withLatestFrom(this.stateService.selectedEstimateId$),
      switchMap(([_action, estimateId]) => {
        return this.modelsService.createDefinition(_action.projectId, _action.estimateId).pipe(
          map((data) => {
            return ModelsActions.createDefinitionSuccess();
          }),
          catchError((error) => {
            if (error.status === 409) return of(ModelsActions.createDefinitionSuccess());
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
      withLatestFrom(this.stateService.selectedEstimateId$, this.stateService.selectedProjectId$),
      switchMap(([_action, estimateId, projectId]) => {
        /** Mock Data to be removed**/
        let model: Model3D = {
          id: 'id1',
          name: '3DModel1',
          thumbnailPath: 'mode1.png',
          status: '1',
          createdDate: '21/06/23',
          estimateId: estimateId,
          projectId: projectId,
        };
        return of(ModelsActions.addModel({ model }));
      })
    )
  );

  addModel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.addModel),
      withLatestFrom(this.stateService.customerId$, this.stateService.selectedProjectId$),
      switchMap(([_action, customerId, projectId]) => {
        return this.modelsService.addModel(_action.model).pipe(
          map((model) => {
            return ModelsActions.addModelSuccess();
          }),
          catchError((error) => {
            if (error.status === 404) {
              return of(ModelsActions.createLibrary({ projectId, customerId }));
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
      withLatestFrom(this.stateService.selectedEstimateId$, this.stateService.selectedProjectId$),
      switchMap(([_action, estimateId, projectId]) => {
        return of(ModelsActions.loadModels({ estimateId, projectId }));
      })
    )
  );

  constructor(
    private actions$: Actions,
    private modelsService: ModelsService,
    private stateService: ModelsStateService
  ) {}
}
