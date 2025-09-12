import { Injectable, Signal } from '@angular/core';
import { EditTypicalRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TakeoffOrchestratorCommands, TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { FeatureFlags } from '../../../../typicals-flags';
import { TypicalsService } from '../services/typicals.service';
import * as TypicalsActions from './typicals.actions';

@Injectable()
export class TypicalsEffects {
  isUpdateFaultToleranceEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DEV_FaultToleranceUpdate
  );

  constructor(
    private actions$: Actions<TypicalsActions.TypicalsActionsUnion>,
    private typicalsService: TypicalsService,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private featureFlagsApi: FeatureFlagsApi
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
          TypicalsActions.addItemsToTypicalSuccess,
          TakeoffOrchestratorEvents.editTypicalSuccess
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
        var editTypicalRequest = <EditTypicalRequest>{
          estimateId: action.estimateId,
          editTypicalData: action.typicalData,
          annotationGroupIdsToDelete: action.annotationGroupIdsToDelete,
        };

        if (this.isUpdateFaultToleranceEnabled()) {
          return of(
            TakeoffOrchestratorCommands.editTypical({
              editTypicalRequest: editTypicalRequest,
            })
          );
        } else {
          return this.typicalsService.editTypical(editTypicalRequest).pipe(
            map((result) => {
              if (result) {
                if (action.deletedLineItemIdsWithLinkedAnnotations.length > 0) {
                  return AnnotationCommands.deleteAnnotationGroupsByItemIdsFromTypical(
                    action.deletedLineItemIdsWithLinkedAnnotations,
                    action.typicalData.typicalHeaderId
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
        }
      })
    )
  );

  deleteTypicalLinkedAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalSuccess),
      map((action) => {
        return TypicalsActions.editTypicalSuccess({ typicalHeaderId: action.typicalHeaderId });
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
