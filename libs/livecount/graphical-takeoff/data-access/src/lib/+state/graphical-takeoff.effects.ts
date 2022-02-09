import { Injectable } from '@angular/core';
import { AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, mapTo, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import * as GraphicalTakeoffFeature from './graphical-takeoff.reducer';

@Injectable()
export class GraphicalTakeoffEffects {
  constructor(
    private readonly actions$: Actions,
    private annotationsService: AnnotationsService,
    private stateService: StateService,
    
  ) {}


  saveAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.saveAnnotations),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$),
      concatMap(([action, userId, userName]) => {
        const item = action.annotationGroup;
        if (item?.annotations.length > 0) {
          // adding user info here
          if (!item.user) {
            item.user = {
              id: userId,
              name: userName,
            };
          }
          return this.annotationsService.saveAnnotationGroup(item).pipe(
            mapTo(GraphicalTakeoffActions.saveAnnotationsSuccess())
          );
        }
        else{
          return of(GraphicalTakeoffActions.saveAnnotationsFailure());
        }
      }),
      catchError((error) => {
        return of(GraphicalTakeoffActions.saveAnnotationsFailure());
      })
    )
  );
}
