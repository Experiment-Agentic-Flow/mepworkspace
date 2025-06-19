import { Injectable, Signal } from '@angular/core';
import { TakeoffOrchestratorCommands, TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { combineLatest, concat, forkJoin, of } from 'rxjs';
import { catchError, filter, map, mergeMap, switchMap, take, tap } from 'rxjs/operators';
import { FeatureFlags } from '../../../../takeoff-graphical-flags';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';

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

  updateAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateAnnotationGroup),
      switchMap((action) => {
        const { isLineItemQuantityUpdated$, isLineItemError$ } = this.estimateTakeoffFacade;
        const { isAnnotationGroupUpdated$, isAnnotationGroupError$ } = this.annotationsFacade;

        this.estimateTakeoffFacade.updateLineItemQuantity(action.annotationGroup.estimateLineItemId, action.quantity);

        const estimateLineItemErrorOrSuccess$ = combineLatest([isLineItemError$, isLineItemQuantityUpdated$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          map(([error, success]) => {
            if (error) {
              throw new Error('Estimate line item update failed');
            } else {
              // not adding user info here because unlike saveAnnotations$, this goes through annotations facade and effects (user info added there)
              this.annotationsFacade.updateAnnotationGroup(action.annotationGroup);
              return true;
            }
          })
        );

        const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupUpdated$]).pipe(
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
              GraphicalTakeoffActions.updateAnnotationGroupSuccess({ annotationGroup: action.annotationGroup })
            );
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoffFeature.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.updateAnnotationGroupFailure({ message: err }));
          })
        );
      })
    )
  );

  updateLineItemAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateLineItemAnnotationGroup),
      switchMap((action) => {
        const { isLineItemQuantitiesUpdated$, isLineItemError$ } = this.estimateTakeoffFacade;
        const { isAnnotationGroupUpdated$, isAnnotationGroupError$ } = this.annotationsFacade;

        this.estimateTakeoffFacade.updateLineItemQuantities(
          action.annotationGroup.estimateLineItemId,
          action.count,
          action.length
        );

        const estimateLineItemErrorOrSuccess$ = combineLatest([isLineItemError$, isLineItemQuantitiesUpdated$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          map(([error, success]) => {
            if (error) {
              throw new Error('Estimate line item update failed');
            } else {
              // not adding user info here because unlike saveAnnotations$, this goes through annotations facade and effects (user info added there)
              this.annotationsFacade.updateAnnotationGroup(action.annotationGroup);
              return true;
            }
          })
        );

        const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupUpdated$]).pipe(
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
              GraphicalTakeoffActions.updateAnnotationGroupSuccess({ annotationGroup: action.annotationGroup })
            );
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoffFeature.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.updateAnnotationGroupFailure({ message: err }));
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
          this.estimateTakeoffFacade.deleteLineItemsByAnnotations(action.itemIds, action.annotationDetails);
        })
      ),
    { dispatch: false }
  );

  updateLineItemByChangingAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup),
      map((action) => {
        if (this.featureAutomaticFittings() && action.itemIds && action.itemIds.length > 0) {
          return GraphicalTakeoffActions.deleteLineItemsByAnnotations({
            itemIds: action.itemIds,
            annotationDetails: action.annotationDetails,
          });
        } else {
          return GraphicalTakeoffActions.updateLineItemAnnotationGroup({
            annotationGroup: action.annotationDetails.annotationGroup,
            count: action.annotationDetails.countedCount,
            length: action.annotationDetails.countedLength,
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
        return GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess({ drawingId: action.drawingId, newScale: action.newScale });
      })
    )
  );

  reloadAnnotationsOnScaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateTakeoffByScaleChangeSuccess),
      mergeMap((action) => [
        DrawingCommands.scaleChangeSuccess({ drawingId: action.drawingId, newScale: action.newScale }),
        AnnotationCommands.reloadAnnotationGroups()
      ])
    )
  );
}
