import { Injectable, Signal } from '@angular/core';
import { TakeoffOrchestratorCommands, TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ActionType, AnnotationGroupSaveObject, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { combineLatest, concat, forkJoin, of } from 'rxjs';
import { catchError, filter, map, switchMap, take, tap } from 'rxjs/operators';
import { FeatureFlags } from '../../../../takeoff-graphical-flags';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';

@Injectable()
export class GraphicalTakeoffEffects {
  readonly featureAutomaticFittings: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_AutomaticFittings
  );

  constructor(
    private actions$: Actions,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private annotationsFacade: AnnotationsFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  updateLineItemsAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateLineItemsAnnotationGroups),
      switchMap((action) => {
        const { isLineItemsQuantitiesUpdated$, isLineItemError$ } = this.estimateTakeoffFacade;
        const { isAnnotationGroupsUpdated$, isAnnotationGroupError$ } = this.annotationsFacade;

        this.estimateTakeoffFacade.updateLineItemsQuantities(
          action.updateLineItemsBatch.map((data) => ({
            itemId: data.annotationDetails.annotationGroup.estimateLineItemId,
            count: data.annotationDetails.countedCount,
            length: data.annotationDetails.countedLength,
          }))
        );

        const estimateLineItemErrorOrSuccess$ = combineLatest([isLineItemError$, isLineItemsQuantitiesUpdated$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          map(([error, success]) => {
            if (error) {
              throw new Error('Estimate line items update failed');
            } else {
              return this.annotationsFacade.updateAnnotationsGroups(
                action.updateLineItemsBatch.map(
                  (data) =>
                    ({
                      annotationGroup: data.annotationDetails.annotationGroup,
                      crudOperation: CrudOperation.save,
                      actionType: ActionType.updateWorkspaceScale,
                    }) as AnnotationGroupSaveObject
                )
              );
            }
          })
        );

        const annotationGroupErrorOrSuccess$ = combineLatest([
          isAnnotationGroupError$,
          isAnnotationGroupsUpdated$,
        ]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          tap(([error, success]) => {
            if (error) {
              throw new Error('Annotation update failed');
            } else {
              return true;
            }
          })
        );

        //wait for isEstimateItemQuantityUpdated to complete, then isAnnotationGroupUpdated to complete and then emit the final value from the last observable i.e 'true'.
        return forkJoin([concat(estimateLineItemErrorOrSuccess$, annotationGroupErrorOrSuccess$)]).pipe(
          take(1),
          switchMap((val, index) => {
            this.toastService.success(
              this.translocoService.translate('graphicalTakeoffFeature.takeoff.updateTakeoffSuccess')
            );
            return of(
              GraphicalTakeoffActions.updateAnnotationGroupsSuccess({
                annotationGroups: action.updateLineItemsBatch.map((data) => data.annotationDetails.annotationGroup),
              })
            );
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoffFeature.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.updateAnnotationGroupsFailure({ message: err }));
          })
        );
      })
    )
  );

  deleteLineItemsByAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup),
        tap((action) => {
          this.estimateTakeoffFacade.deleteLineItemsByAnnotationGroup(action.itemIds, action.fittingId);
        })
      ),
    { dispatch: false }
  );

  deleteLineItemsByAnnotations$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.deleteLineItemsByAnnotations),
        tap((action) => {
          this.estimateTakeoffFacade.deleteLineItemsByAnnotations(action.itemIds, action.annotationsDetails);
        })
      ),
    { dispatch: false }
  );

  updateLineItemsByChangingAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateLineItemsByChangingAnnotationGroups),
      map((action) => {
        const deleteLineItemsAnnotationGroups = action.updateLineItemsBatch
          .filter((item) => item.itemIds && item.itemIds.length > 0)
          .map((item) => item);

        if (this.featureAutomaticFittings() && deleteLineItemsAnnotationGroups.length > 0) {
          return GraphicalTakeoffActions.deleteLineItemsByAnnotations({
            itemIds: deleteLineItemsAnnotationGroups[0].itemIds,
            annotationsDetails: deleteLineItemsAnnotationGroups.map((item) => item.annotationDetails),
          });
        } else {
          return GraphicalTakeoffActions.updateLineItemsAnnotationGroups({
            updateLineItemsBatch: action.updateLineItemsBatch.map((data) => ({
              annotationDetails: data.annotationDetails,
            })),
          });
        }
      })
    )
  );

  updateTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateTakeoff),
      map((action) => {
        return TakeoffOrchestratorCommands.updateTakeoff({
          updateTakeoffInformation: action.updateTakeoffInformation,
          actionType: action.actionType,
        });
      })
    )
  );

  updateTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorEvents.updateTakeoffSuccess),
      map((action) => {
        this.toastService.success(
          this.translocoService.translate('graphicalTakeoffFeature.takeoff.updateTakeoffSuccess')
        );
        return GraphicalTakeoffActions.updateTakeoffSuccess({
          annotationGroupSaveObjects: action.annotationGroupSaveObjects,
        });
      })
    )
  );

  updateTakeoffFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorEvents.updateTakeoffFailed),
      map(() => {
        this.toastService.error(this.translocoService.translate('graphicalTakeoffFeature.takeoff.failedTakeoff'));
        return GraphicalTakeoffActions.updateTakeoffFailed();
      })
    )
  );

  updateTakeoffByScaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess),
      map((action) => {
        return GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess({
          drawingId: action.drawingId,
          newScale: action.newScale,
        });
      })
    )
  );

  reloadAnnotationsOnScaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess),
      map(() => AnnotationCommands.reloadAnnotationGroups())
    )
  );
}
