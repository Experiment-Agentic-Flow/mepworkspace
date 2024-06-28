import { Injectable } from '@angular/core';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import * as AnnotationActions from '../annotations.actions';

@Injectable({ providedIn: 'root' })
export class PublishEventEffects {
  constructor(private actions$: Actions) {}

  cloneAndUnlinkAnnotationsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationActions.cloneAndUnlinkAnnotationsSuccess),
      map(() => {
        return AnnotationEvents.cloneAndUnlinkAnnotationsSuccess();
      })
    )
  );
}
