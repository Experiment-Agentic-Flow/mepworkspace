import { Injectable } from '@angular/core';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as AutomaticFittingsActions from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { PriceLaborPayload, PriceLaborService } from '@hcworkspace/hcui/shared/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';

@Injectable()
export class TakeOffWorkflowsOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private annotationsFacade: AnnotationsFacade,
    private licenseFacade: LicenseFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private drawingFacade: DrawingsFacade,
    private priceLaborService: PriceLaborService
  ) {}

  graphicalQuantityChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.updateSelectedLineItemQuantity),
      withLatestFrom(
        this.estimateTakeoffFacade.selectedLineItem$,
        this.drawingFacade.allDrawings$,
        this.licenseFacade.featureServerSideCalculations$
      ),
      filter(([action, selectedEstimateLineItem, allDrawings, isServerSideCalculationsFeatureFlagEnabled]) => {
        const hasDigitalDrawing = allDrawings?.some((d) => d.isDigitalDrawing);
        return (
          action.quantity &&
          !selectedEstimateLineItem.isAssembly &&
          hasDigitalDrawing &&
          isServerSideCalculationsFeatureFlagEnabled
        );
      }),
      switchMap(([action, selectedEstimateLineItem]) => {
        return this.priceLaborService
          .calculateTotalPriceLabor(
            new PriceLaborPayload(
              selectedEstimateLineItem.unitPrice,
              selectedEstimateLineItem.labor,
              selectedEstimateLineItem.quantity,
              selectedEstimateLineItem.priceQuantity
            )
          )
          .pipe(
            map((response) => {
              return EstimateTakeoffActions.graphicalQuantityChanged({ priceLaborQuantity: response });
            })
          );
      })
    )
  );

  createLineItemSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItemSuccess),
      map((action) => {
        return WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: action.item });
      })
    )
  );

  generateAutoFittingsWithLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.generateAutoFittingsWithLineItems),
      withLatestFrom(this.licenseFacade.featureAutomaticFittings$),
      filter(([_, featureAutomaticFittings]) => featureAutomaticFittings === true),
      map(([action, _]) => {
        const estimateLineItem = action.estimateLineItem;
        return AutomaticFittingsActions.getConnectorPoints({ estimateLineItem: estimateLineItem });
      })
    )
  );

  updateLineItemAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess),
      map((action) => {
        return GraphicalTakeoffActions.updateLineItemAnnotationGroup({
          annotationGroup: action.annotationDetails.annotationGroup,
          count: action.annotationDetails.countedCount,
          length: action.annotationDetails.countedLength,
        });
      })
    )
  );

  createLineItemsWithAutomaticFittings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsActions.generateLineItemFittingsSuccess),
      withLatestFrom(
        this.licenseFacade.featureAutomaticFittings$,
        this.annotationsFacade.currentAnnotation$,
        this.licenseFacade.featureDevRefactorTakeoff$
      ),
      filter(
        ([_, featureAutomaticFittings, , isDevTakeoffRefactor]) =>
          featureAutomaticFittings === true && !isDevTakeoffRefactor
      ),
      map(([action, _, annotationGroup]) => {
        const lineItemsToCreate = [action.estimateLineItem, ...action.automaticFittings];
        return TakeoffOrchestratorActions.createLineItemsAnnotations({
          lineItems: lineItemsToCreate,
          annotationGroup: annotationGroup,
        });
      })
    )
  );

  createAssemblySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createAssemblySuccess),
      map((action) => {
        return WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: action.assembly });
      })
    )
  );

  deleteLineItemsByAnnotationGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess),
        tap((action) => {
          this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(action.fittingId);
        })
      ),
    { dispatch: false }
  );

  takeoffCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.takeoffCreated),
      mergeMap((action) => {
        return [
          EstimateTakeoffActions.saveLineItemsSuccess({
            lineItems: action.takeoffInformation.estimateLineItems,
          }),
          AnnotationsActions.saveAnnotationGroupBySagaSuccess(action.takeoffInformation.annotationGroup),
          WbsActions.setLastUsedWorkBreakdowns({
            estimateLineItem: action.takeoffInformation.estimateLineItems[0],
          }),
        ];
      })
    )
  );

  saveAnnotationGroupBySagaSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.saveAnnotationGroupBySagaSuccess),
      withLatestFrom(this.estimateTakeoffFacade.isLineItemCreated$),
      filter(([_, isLineItemCreated]) => isLineItemCreated),
      map(() => {
        return GraphicalTakeoffActions.saveTakeoffCompleted();
      })
    )
  );

  takeoffError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.takeoffError),
      mergeMap((action) => {
        if (action.takeoffErrorInformation?.descriptionNotUniqueError) {
          return [
            EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }),
            GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }),
          ];
        }

        return [
          EstimateTakeoffActions.saveTakeoffError(),
          GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }),
        ];
      })
    )
  );

  unlinkAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess),
      withLatestFrom(this.licenseFacade.featureLinkUnlinkAnnotation$),
      filter(([_, isLinkUnlinkAnnotationEnabled]) => isLinkUnlinkAnnotationEnabled),
      map(([action, _]) => {
        return AnnotationsActions.unlinkAnnotationSuccess({
          unlinkTakeoffIds: [{ takeoffId: action.unlinkInformation.estimateLineItemId }],
        });
      })
    )
  );

  unlinkLineItemAnnotationCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.unlinkAnnotationSuccess),
      withLatestFrom(this.licenseFacade.featureLinkUnlinkAnnotation$),
      filter(([_, isLinkUnlinkAnnotationEnabled]) => isLinkUnlinkAnnotationEnabled),
      map(() => {
        return TakeoffOrchestratorActions.unlinkLineItemAnnotationCompleted();
      })
    )
  );

  linkAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.linkLineItemAnnotationSuccess),
      withLatestFrom(this.licenseFacade.featureLinkUnlinkAnnotation$),
      filter(([_, isLinkUnlinkAnnotationEnabled]) => isLinkUnlinkAnnotationEnabled),
      map(([action, _]) => {
        return AnnotationsActions.linkAnnotationSuccess(
          action.linkInformation.estimateLineItemId,
          action.linkInformation.annotationGroupId
        );
      })
    )
  );

  linkLineItemAnnotationCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.linkAnnotationSuccess),
      withLatestFrom(this.licenseFacade.featureLinkUnlinkAnnotation$),
      filter(([_, isLinkUnlinkAnnotationEnabled]) => isLinkUnlinkAnnotationEnabled),
      map(() => {
        return TakeoffOrchestratorActions.linkLineItemAnnotationCompleted();
      })
    )
  );

  deleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteTakeoffSuccess),
      withLatestFrom(this.licenseFacade.featureDeleteTakeoffSaga$),
      filter(([_, isDeleteTakeoffEnabled]) => isDeleteTakeoffEnabled),
      map(([action, _]) => {
        if (action.deleteInformation.annotationGroupId != null) {
          return AnnotationsActions.deleteTakeoffSuccess(action.deleteInformation.annotationGroupId);
        }
        return TakeoffOrchestratorActions.deleteTakeoffCompleted();
      })
    )
  );

  deleteTakeoffCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.deleteTakeoffSuccess),
      withLatestFrom(this.licenseFacade.featureDeleteTakeoffSaga$),
      filter(([_, isDeleteTakeoffEnabled]) => isDeleteTakeoffEnabled),
      map(() => {
        return TakeoffOrchestratorActions.deleteTakeoffCompleted();
      })
    )
  );
}
