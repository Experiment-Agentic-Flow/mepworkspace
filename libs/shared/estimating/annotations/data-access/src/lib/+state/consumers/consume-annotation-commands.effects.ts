import { Injectable } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { StateService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as AnnotationActions from '../annotations.actions';

@Injectable()
export class ConsumeAnnotationCommandsEffects {
  constructor(
    private actions$: Actions<AnnotationActions.AnnotationActionsUnion>,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private stateService: StateService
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
        this.stateService.notifyActiveAnnotationsUpdated();
        return AnnotationActions.updateAnnotationGroupsUpdateTakeoffSagaSuccess(action.payload);
      })
    );
  });
}
