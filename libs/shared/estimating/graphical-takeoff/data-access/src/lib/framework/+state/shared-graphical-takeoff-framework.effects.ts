import { Injectable } from '@angular/core';
import * as SharedGraphicalTakeoffActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';

@Injectable()
export class SharedGraphicalTakeoffFrameworkEffects {
  selectAnnotationsByTakeoffIds$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds),
        map(({ takeoffIds, isExternal }) => {
          this.annotationSelectionManager.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);
        })
      ),
    { dispatch: false }
  );

  selectAnnotationsByGroupIds$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds),
        map(({ groupIds, isExternal }) => {
          this.annotationSelectionManager.selectAnnotationsByGroupIds(groupIds, isExternal);
        })
      ),
    { dispatch: false }
  );

  constructor(private actions$: Actions, private annotationSelectionManager: AnnotationSelectionManager) {}
}
