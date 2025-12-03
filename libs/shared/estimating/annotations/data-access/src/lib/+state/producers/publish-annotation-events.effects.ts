import { Injectable } from '@angular/core';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';

@Injectable()
export class PublishAnnotationEventsEffects {
  constructor(private actions$: Actions) {}

  syncDeletedAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationCommands.syncDeletedAnnotationGroups),
      map(() => {
        return AnnotationEvents.annotationGroupDeleted();
      })
    )
  );
}
