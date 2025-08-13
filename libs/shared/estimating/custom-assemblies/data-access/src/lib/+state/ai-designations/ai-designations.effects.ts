import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs/operators';

import { AssembliesService } from '../../services/assemblies.service';
import * as AiDesignationsActions from './ai-designations.actions';

@Injectable()
export class AiDesignationsEffects {

  constructor(
    private readonly actions$: Actions,
    private assembliesService: AssembliesService  ) {}
 
  //Temporary effect to mock getting AI schedules
  //This will use Signal R in the proper implementation
  getAISchedules$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiDesignationsActions.getAISchedules),
      switchMap((action) => {
        return this.assembliesService.getAISchedules(action.drawingId).pipe(
          map((aiSchedules) => {
            return AiDesignationsActions.getAISchedulesSuccess({ aiSchedules });
          }),
        );
      })
    )
  );
}
