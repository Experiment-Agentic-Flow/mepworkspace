import { Injectable } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom } from 'rxjs/operators';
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

  syncLinkedAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationCommands.syncLinkedAnnotationGroup),
        map(() => {
          this.toastService.success(
            this.translocoService.translate('sharedAnnotationsDataAccess.linkItemToAnnotation.successLink')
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
            this.translocoService.translate('sharedAnnotationsDataAccess.unlinkItemFromAnnotation.successUnlink')
          );
        })
      ),
    { dispatch: false }
  );

  syncSaveAnnotationGroupsSuccess$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(AnnotationCommands.syncSaveAnnotationGroupsSuccess),
      map((action) => {
        return AnnotationActions.saveAnnotationGroupsSuccess(action.payload);
      })
    );
  });

  deleteAnnotationGroupsByItemIdsFromTypical$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(AnnotationCommands.deleteAnnotationGroupsByItemIdsFromTypical),
      map((action) => {
        return AnnotationActions.deleteAnnotationGroupsByItemIdsFromTypical(
          action.deletedLineItemIdsWithLinkedAnnotations,
          action.typicalHeaderId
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
      map(([_, drawingId]) => {
        this.annotationsFacade.resetCurrentAnnotationGroup();
        return AnnotationActions.loadDrawingAnnotations(drawingId);
      })
    )
  );

  loadAnnotationGroupsForDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationCommands.loadAnnotationGroupsForDrawing),
      map((action) => AnnotationActions.loadDrawingAnnotations(action.drawingId))
    )
  );
}
