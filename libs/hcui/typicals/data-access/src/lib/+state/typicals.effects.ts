import { Injectable } from '@angular/core';
import * as TypicalsActions from './typicals.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, filter, map, switchMap, take } from 'rxjs/operators';
import { combineLatest, of } from 'rxjs';
import { TypicalsService } from '../services/typicals.service';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Store } from '@ngrx/store';

@Injectable()
export class TypicalsEffects {
  constructor(
    private actions$: Actions<TypicalsActions.TypicalsActionsUnion>,
    private typicalsService: TypicalsService,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private annotationsApi: AnnotationsApi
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
      switchMap((action: { typicalData: any; annotationGroupIdsToDelete: string[] }) => {
        return this.typicalsService.editTypical(action.typicalData).pipe(
          switchMap((result) => {
            if (result) {
              if (action.annotationGroupIdsToDelete.length > 0) {
                return of(
                  TypicalsActions.deleteTypicalLinkedAnnotation({
                    annotationGroupIdList: action.annotationGroupIdsToDelete,
                  })
                );
              } else {
                return of(TypicalsActions.editTypicalSuccess({ response: result }));
              }
            } else {
              return of(TypicalsActions.typicalError());
            }
          }),
          catchError((error) => {
            return of(TypicalsActions.typicalError());
          })
        );
      })
    )
  );

  deleteTypicalLinkedAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.deleteTypicalLinkedAnnotation),
      switchMap(() => {
        return combineLatest([
          this.annotationsApi.isAnnotationGroupsDeleted$,
          this.annotationsApi.isAnnotationGroupsError$,
        ]).pipe(
          filter(([isDeleted, error]) => isDeleted || error), // Proceed if either isDeleted or error is true
          take(1), // Take only the first emission that matches the filter
          switchMap(([isDeleted, error]) => {
            if (isDeleted) {
              return of(TypicalsActions.editTypicalSuccess({ response: true }));
            } else {
              return of(TypicalsActions.typicalError());
            }
          })
        );
      }),
      catchError((error) => {
        return of(TypicalsActions.typicalError());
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
            return TypicalsActions.addItemsToTypicalSuccess({ response: result });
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
