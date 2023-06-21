import { Injectable } from '@angular/core';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import * as ModelsActions from './models.actions';
import { ModelsService } from '../services/models.service';
import { map, switchMap } from 'rxjs/operators';

@Injectable() //implements OnInitEffects
export class ModelsEffects {
    loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      switchMap((_action) => {
        return this.modelsService.loadModels(_action.estimateId).pipe(
          map((data) => {
            return ModelsActions.modelsLoaded({ payload: data });
          }),
        );
      })
    )
  );

  constructor(private actions$: Actions, private modelsService: ModelsService) {}
}
