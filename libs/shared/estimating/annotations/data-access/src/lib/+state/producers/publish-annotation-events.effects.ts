import { Injectable } from '@angular/core';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';

@Injectable()
export class PublishAnnotationEventsEffects {
  constructor(private actions$: Actions) {}

  syncAnnotationGroupLinked$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationCommands.syncLinkedAnnotationGroup),
      map(() => {
        return AnnotationEvents.annotationGroupLinked();
      })
    )
  );

  syncDeletedAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationCommands.syncDeletedAnnotationGroup),
      map(() => {
        return AnnotationEvents.annotationGroupDeleted();
      })
    )
  );
}
