import { Injectable, Signal } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, filter, tap } from 'rxjs/operators';
import { combineLatest, concat, forkJoin, of, throwError } from 'rxjs';
import { concatMap, map, retry, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../../../application-services/state.service';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { FeatureFlags } from '../../../../takeoff-graphical-flags';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable()
export class GraphicalTakeoffEffects {
  readonly featureAutomaticFittings: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_AutomaticFittings);
  
  constructor(
    private actions$: Actions,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private annotationsFacade: AnnotationsFacade,
    private estimateLineItemService: EstimateLineItemService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private canvasManager: CanvasManager,
    private stateService: StateService,
    private featureFlagsApi: FeatureFlagsApi,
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
            return of(GraphicalTakeoffActions.updateAnnotationGroupSuccess());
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
            return of(GraphicalTakeoffActions.updateAnnotationGroupSuccess());
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoffFeature.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.updateAnnotationGroupFailure({ message: err }));
          })
        );
      })
    )
  );

  deleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteTakeoff),
      switchMap((action) => {
        const isEstimateItemDeleted$ = this.estimateTakeoffFacade.isLineItemDeleted$;
        const isEstimateItemError$ = this.estimateTakeoffFacade.isLineItemError$;
        const isAnnotationGroupDeleted$ = this.annotationsFacade.isAnnotationGroupDeleted$;
        const isAnnotationGroupError$ = this.annotationsFacade.isAnnotationGroupError$;

        this.estimateTakeoffFacade.deleteLineItem(action.estimateLineItemId);

        const estimateLineItemErrorOrSuccess$ = combineLatest([isEstimateItemError$, isEstimateItemDeleted$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          map(([error, success]) => {
            if (error) {
              this.toastService.error(
                this.translocoService.translate('graphicalTakeoffFeature.deleteItem.failureDelete')
              );
              throw new Error('Estimate line item deletion failed');
            } else {
              this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(action.estimateLineItemId);
              return true;
            }
          })
        );

        const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupDeleted$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          tap(([error, success]) => {
            if (error) {
              this.toastService.error(
                this.translocoService.translate('graphicalTakeoffFeature.deleteItem.failureDelete')
              );
              throw new Error('Annotation deletion failed');
            } else {
              return true;
            }
          })
        );

        //wait for isEstimateItemQuantityDeleted to complete, then isAnnotationGroupDeleted to complete and then emit the final value from the last observable i.e 'true'.
        return forkJoin([concat(estimateLineItemErrorOrSuccess$, annotationGroupErrorOrSuccess$)]).pipe(
          switchMap((success) => {
            if (action.itemDescription) {
              const itemDescription = action.itemDescription;
              this.toastService.success(
                this.translocoService.translate('graphicalTakeoffFeature.deleteItem.successDelete', {
                  itemDescription,
                }),
                'success'
              );
            } else {
              this.toastService.success(
                this.translocoService.translate('graphicalTakeoffFeature.deleteItem.successDeleteGeneric'),
                'success'
              );
            }

            return of(GraphicalTakeoffActions.deleteTakeoffSuccess({ estimateLineItemId: action.estimateLineItemId }));
          }),
          tap(() => {
            this.stateService.notifyActiveAnnotationsUpdated();
          }),
          catchError((error) => {
            return of(GraphicalTakeoffActions.deleteTakeoffFailure({ message: '' }));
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

  deleteTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteTakeoffSuccess),
      switchMap((action) => {
        this.canvasManager.hideAnnotationsByTakeoffIdsOnCanvas([action.estimateLineItemId]);
        return of(GraphicalTakeoffActions.deleteTakeoffCommandSent());
      })
    )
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
}
