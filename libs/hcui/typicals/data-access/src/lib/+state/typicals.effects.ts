import { Injectable } from '@angular/core';
import * as TypicalsActions from './typicals.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { TypicalsService } from '../services/typicals.service';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AnnotationEvents, AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';

@Injectable()
export class TypicalsEffects {
  constructor(
    private actions$: Actions<TypicalsActions.TypicalsActionsUnion>,
    private typicalsService: TypicalsService,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  createTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.createTypical),
      switchMap((action) => {
        return this.typicalsService.createTypical(action.typicalData).pipe(
          map((result) => {
            if (result) {
              return TypicalsActions.createTypicalSuccess({ response: result });
            } else {
              return TypicalsActions.typicalError();
            }
          }),
          catchError((error) => {
            console.error(error.message);
            return of(TypicalsActions.typicalError());
          })
        );
      })
    )
  );

  saveTypicalSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TypicalsActions.createTypicalSuccess,
          TypicalsActions.editTypicalSuccess,
          TypicalsActions.addItemsToTypicalSuccess
        ),
        map(() => this.toastService.success(this.translocoService.translate('typicals.savedTypicalSuccess')))
      ),
    { dispatch: false }
  );

  typicalError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TypicalsActions.typicalError),
        map(() => this.toastService.error(this.translocoService.translate('typicals.savedTypicalFailed')))
      ),
    { dispatch: false }
  );

  editTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.editTypical),
      switchMap((action) => {
        return this.typicalsService.editTypical(action.typicalData).pipe(
          map((result) => {
            if (result) {
              if (action.deletedLineItemIdsWithLinkedAnnotations.length > 0) {
                return AnnotationCommands.deleteAnnotationGroupsByItemIdsFromTypical(
                  action.deletedLineItemIdsWithLinkedAnnotations
                );
              } else {
                return TypicalsActions.editTypicalSuccess({ typicalHeaderId: action.typicalData.typicalHeaderId });
              }
            } else {
              return TypicalsActions.typicalError();
            }
          }),
          catchError((error) => {
            console.error(error.message);
            return of(TypicalsActions.typicalError());
          })
        );
      })
    )
  );

  deleteTypicalLinkedAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalSuccess),
      map(() => {
        return TypicalsActions.editTypicalSuccess({ typicalHeaderId: ''});
      })
    )
  );

  deleteTypicalLinkedAnnotationError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalError),
      map(() => {
        return TypicalsActions.typicalError();
      })
    )
  );

  checkIsExistingTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.checkIsExistingTypical),
      switchMap((action) => {
        return this.typicalsService.checkIsExistingTypical(action.typicalData).pipe(
          map((result) => {
            return TypicalsActions.isExistingTypical({ typicalItemExists: result });
          }),
          catchError((error) => {
            console.error(error.message);
            return of(TypicalsActions.typicalError());
          })
        );
      })
    )
  );

  addItemsToTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.addItemsToTypical),
      switchMap((action) => {
        return this.typicalsService.addItemsToTypical(action.typicalInfo).pipe(
          map((result) => {
            return TypicalsActions.addItemsToTypicalSuccess({ typicalHeaderId: action.typicalInfo.typicalHeaderId });
          }),
          catchError((error) => {
            console.error(error.message);
            return of(TypicalsActions.typicalError());
          })
        );
      })
    )
  );

  getTypicalDefinition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.getTypicalDefinition),
      switchMap((action) => {
        return this.typicalsService.getTypicalDefinition(action.estimateId, action.typicalHeaderId).pipe(
          map((result) => {
            return TypicalsActions.getTypicalDefinitionSuccess({ response: result });
          })
        );
      })
    )
  );
}
