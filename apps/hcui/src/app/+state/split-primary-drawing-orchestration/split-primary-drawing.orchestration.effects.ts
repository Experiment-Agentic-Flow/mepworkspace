import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';

@Injectable()
export class SplitPrimaryDrawingOrchestrationEffects {
  constructor(private actions$: Actions) {}

  showDrawingSnackbarInSplitWindow$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.showDrawingSnackbarInSplitWindow),
      map((action) => {
        return SplitPrimaryDrawingActions.showSnackbarForLinkAnnotation({
          selectedLineItemId: action.selectedLineItemId,
        });
      })
    )
  );
}
