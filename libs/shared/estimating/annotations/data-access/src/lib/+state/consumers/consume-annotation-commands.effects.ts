import { Injectable } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, of } from 'rxjs';
import { map, mergeMap, withLatestFrom } from 'rxjs/operators';
import * as AnnotationActions from '../annotations.actions';
import { AnnotationsFacade } from '../annotations.facade';

@Injectable()
export class ConsumeAnnotationCommandsEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private annotationsFacade: AnnotationsFacade
  ) {}

  syncDeletedAnnotationGroups$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationCommands.syncDeletedAnnotationGroups),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.deleteTakeoff.successDelete')
          );
        })
      ),
    { dispatch: false }
  );

  syncLinkedAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationCommands.syncLinkedAnnotationGroup),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.linkAnnotation.successLink')
          );
        })
      ),
    { dispatch: false }
  );

  syncUnlinkedAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationCommands.syncUnlinkedAnnotationGroup),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.unlinkAnnotation.successUnlink')
          );
        })
      ),
    { dispatch: false }
  );

  saveAnnotationGroups$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(AnnotationCommands.saveAnnotationGroups),
      map((action) => {
        return AnnotationActions.saveAnnotationGroups(action.payload);
      })
    );
  });

  deleteAnnotationGroupsByItemIdsFromTypical$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(AnnotationCommands.deleteAnnotationGroupsByItemIdsFromTypical),
      map((action) => {
        return AnnotationActions.deleteAnnotationGroupsByItemIdsFromTypical(
          action.deletedLineItemIdsWithLinkedAnnotations
        );
      })
    );
  });

  updateAnnotationGroupsUpdateTakeoffSagaSuccess$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(AnnotationCommands.updateAnnotationGroupsUpdateTakeoffSagaSuccess),
      map((action) => {
        return AnnotationActions.updateAnnotationGroupsUpdateTakeoffSagaSuccess(action.payload);
      })
    );
  });

  reloadAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationCommands.reloadAnnotationGroups),
      withLatestFrom(this.annotationsFacade.drawingId$),
      map(([_, drawingId]) => AnnotationActions.loadDrawingAnnotations(drawingId))
    )
  );

  editTypicalSuccess$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(AnnotationCommands.editTypicalSuccess),
      mergeMap((action) => {
        if (action.deletedAnnotationGroupIds.length > 0) {
          return of(AnnotationActions.editTypicalSuccess(action.deletedAnnotationGroupIds));
        } else {
          return EMPTY;
        }
      })
    );
  });
}
