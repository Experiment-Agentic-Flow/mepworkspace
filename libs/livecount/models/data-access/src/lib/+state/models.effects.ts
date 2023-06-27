import { Injectable } from '@angular/core';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable() //implements OnInitEffects
export class ModelsEffects {
    loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      switchMap((_action) => {
        return this.modelsService.loadModels(_action.estimateId).pipe(
          map((data) => {
            return ModelsActions.modelsLoaded({ models: data });
          }),
          catchError((error)=>{
            return of(ModelsActions.modelsLoadError(error));
          })
        );
      })
    )
  );

  constructor(private actions$: Actions, private modelsService: ModelsService) {}
}
