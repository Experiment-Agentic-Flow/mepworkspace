import { Injectable } from '@angular/core';
import * as AutomaticFittingsAction from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import * as EstimateTakeoffAction from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { zip } from 'rxjs';
import { filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '../../application-services/state.service';
import * as TakeoffOrchestratorAction from '../takeoff-orchestrator.actions';
import { generateLineItem, lineItemGenerated } from '../takeoff-orchestrator.actions';
import { estimateLineItemMapper } from '@hcworkspace/hcui/takeoff/orchestrator/util';

@Injectable()
export class GenerateLineItemOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private estimateFacade: EstimatesFacade,
    private drawingFacade: DrawingsFacade,
    private annotationsFacade: AnnotationsFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private wbsFacade: WbsFacade,
    private takeoffWbsBuilderService: TakeoffWbsBuilderService,
    private stateService: TakeoffOrchestratorDataAccessStateServiceInterface
  ) {}

  /**
   * 1.
   * This effect receives a partial line item from a specialized library that has added relevant data to the line item.
   * The responsibility of the effect is to continue to build the line by mapping the remaining information from:
   * shared takeoff, annotation, drawing, estimate and WBS data.
   **/
  generateEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(generateLineItem),

      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(([action, _]) => action),

      switchMap((action) => {
        return zip(
          this.sharedTakeoffFacade.activeTakeoff$,
          this.annotationsFacade.currentAnnotation$,
          this.drawingFacade.selectedDrawing$,
          this.estimateFacade.selectedEstimateId$,
          this.wbsFacade.selectedNodesExtended$
          // "active" nodes are not the same as "extended nodes", which is the WBS data that is required to save against the line,
          // albeit with additional processing.
          // We need to also expose "extended nodes" in the WBS state so we can select it as required.
        ).pipe(
          map(([activeTakeoff, annotationGroup, drawing, estimateId, selectedNodesExtended]) => {
            const estimateLineItem: EstimateLineItem = {
              ...action.estimateLineItem,
              ...estimateLineItemMapper.mapToEstimateLineItem(activeTakeoff),
              ...this.mapWbs(action.estimateLineItem, selectedNodesExtended),
              annotationGroupId: annotationGroup?.annotations.length > 0 ? annotationGroup.id : undefined,
              drawingId: drawing?.id,
              estimateId: estimateId,
            } as EstimateLineItem;
            return lineItemGenerated({ estimateLineItem: estimateLineItem });
          })
        );
      }),
      tap(() => console.log('ORCHESTRATOR: GENERATED ESTIMATE LINE ITEM'))
    )
  );

  /**
   * 1.1 Active when auto fittings generation has been ENABLED.
   * This effect receives the fully populated line item.
   * The responsibility of the effect is to request for automatic fittings to be generated.
   **/
  generateAutoFittingLineItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(lineItemGenerated),

      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(([action, _]) => action),

      withLatestFrom(this.automaticFittingsFacade.isFittingGenerationEnabled$),
      filter(([_, isAutoFittingsEnabled]) => !!isAutoFittingsEnabled),
      map(([action]) => {
        // The below auto fittings action will generate the auto fitting line items.
        // The outcome of which will be a "generateLineItemFittingsSuccess" action.
        // This can then be handled to create the lines via saga flow.
        return AutomaticFittingsAction.getConnectorPoints({ estimateLineItem: action.estimateLineItem });
      }),
    )
  );

  /**
   * 2.1. Active when there are no annotations associated with the line.
   * This effect receives the fully populated line item.
   * The responsibility of the effect is to dispatch the action to save the takeoff outside of the saga flow (for now).
   **/
  createLineItemWithoutAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(lineItemGenerated),

      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(([action, _]) => action),

      filter((action) => !action.estimateLineItem.annotationGroupId),
      map((action) => EstimateTakeoffAction.createLineItem({ item: action.estimateLineItem }))
    )
  );

  /**
   * 2.2. Active when auto fitting generation has been DISABLED.
   * This effect receives the fully populated line item.
   * The responsibility of the effect is to dispatch the action to save the takeoff using the existing "saveTakeoff" action.
   **/
  createLineItemWithAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(lineItemGenerated),

      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(([action, _]) => action),

      withLatestFrom(
        this.annotationsFacade.currentAnnotation$,
        this.automaticFittingsFacade.isFittingGenerationEnabled$
      ),
      filter(
        ([action, , isAutoFittingsEnabled]) => action.estimateLineItem.annotationGroupId && !isAutoFittingsEnabled
      ),
      map(([action, annotations]) =>
        TakeoffOrchestratorAction.saveTakeoff({ lineItems: [action.estimateLineItem], annotationGroup: annotations })
      ),
    )
  );

  /**
   * 2.3
   * This effect receives the original line item and any auto fitting lines that were generated by the automatic fittings feature.
   * The responsibility of the effect is to dispatch the action to listen for generated items and save the line using the existing "saveTakeoff" action.
   **/
  createLineItemsWithAutoFittings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsAction.generateLineItemFittingsSuccess),

      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(([action, _]) => action),

      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      map(([action, annotations]) =>
        TakeoffOrchestratorAction.saveTakeoff({
          lineItems: [action.estimateLineItem, ...action.automaticFittings],
          annotationGroup: annotations,
        })
      ),
    )
  );

  /**
   * 3.
   * This effect receives line item created actions.
   * The responsibility of the effect is to dispatch an action to notify that takeoff is complete regardless of the status.
   **/
  takeoffFinished$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorAction.takeoffCreated, EstimateTakeoffAction.createLineItemSuccess),

      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(([action, _]) => action),

      map(() => SharedTakeoffAction.takeoffFinished()),
    )
  );

  private mapWbs(
    estimateLineItem: Partial<EstimateLineItem>,
    wbsNodesExtended: WbsNodeExtended[]
  ): Partial<EstimateLineItem> {
    this.takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem as EstimateLineItem, wbsNodesExtended);
    return estimateLineItem;
  }
}
