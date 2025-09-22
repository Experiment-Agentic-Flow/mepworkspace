import { Injectable, Signal } from '@angular/core';
import { TakeoffOrchestratorCommands } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupSaveObject, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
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

        const updateLineItemsQuantities = Object.values(
          action.updateLineItemsBatch.reduce(
            (accumulator: { [itemId: string]: { itemId: string; count: number; length: number } }, data) => {
              const itemId = data.annotationDetails.annotationGroup.estimateLineItemId;
              const currentCount = data.annotationDetails.countedCount;
              const currentLength = data.annotationDetails.countedLength;

              // Invariant: For any given itemId, the last duplicate (there are elements from the array
              // that could have the same itemId) has the highest count/length.
              // Therefore, we simply overwrite on each occurrence so the last one wins.
              accumulator[itemId] = {
                itemId,
                count: currentCount,
                length: currentLength,
              };
              return accumulator;
            },
            {} as { [itemId: string]: { itemId: string; count: number; length: number } }
          )
        );

        this.estimateTakeoffFacade.updateLineItemsQuantities(updateLineItemsQuantities);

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
          this.estimateTakeoffFacade.deleteLineItemsByAnnotations(
            action.annotationIdsToDelete,
            action.annotationsDetails
          );
        })
      ),
    { dispatch: false }
  );

  updateLineItemsByChangingAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateLineItemsByChangingAnnotationGroups),
      map((action) => {
        const deleteLineItemsAnnotationGroups = action.updateLineItemsBatch
          .filter((item) => item.annotationIdsToDelete && item.annotationIdsToDelete.length > 0)
          .map((item) => item);

        if (this.featureAutomaticFittings() && deleteLineItemsAnnotationGroups.length > 0) {
          return GraphicalTakeoffActions.deleteLineItemsByAnnotations({
            annotationIdsToDelete: deleteLineItemsAnnotationGroups[0].annotationIdsToDelete,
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
}
