import { Injectable } from '@angular/core';
import * as AutomaticFittingsAction from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import * as EstimateTakeoffAction from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorAction from '../takeoff-orchestrator.actions';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { zip } from 'rxjs';
import cloneDeep from 'lodash/cloneDeep';
import { filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '../../application-services/state.service';
import { generateLineItem } from '../takeoff-orchestrator.actions';
import { mapToEstimateLineItem } from '@hcworkspace/hcui/takeoff/orchestrator/util';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import { CoreTakeoffFacade, CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup, TakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable()
export class GenerateLineItemOrchestratorEffects {
  
  constructor(
    private actions$: Actions,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private takeoffWbsBuilderService: TakeoffWbsBuilderService,
    private stateService: TakeoffOrchestratorDataAccessStateServiceInterface
  ) {}

  /**
   * This effect receives a partial line item from a specialized library that has added relevant data to the line item.
   * The responsibility of the effect is to continue to build the line by mapping the remaining information from:
   * core takeoff, annotation, drawing, estimate and WBS data.
   **/
  generateEstimateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(generateLineItem),
      switchMap((action) => {
        return zip(
          this.coreTakeoffFacade.activeTakeoff$,
          this.stateService.currentAnnotation$,
          this.stateService.selectedDrawing$,
          this.stateService.selectedEstimateId$,
          this.stateService.selectedNodesExtended$,
          this.automaticFittingsFacade.isFittingGenerationEnabled$,
          this.stateService.featureDevAutomaticFittingsPreview$,
          this.automaticFittingsFacade.fittingsSolutions$,
        ).pipe(
          map(([activeTakeoff, annotationGroup, drawing, estimateId, selectedNodesExtended, isAutoFittingsEnabled, isFeatureDevAfPreviewEnabled, fittingsSolutions]) => {
            const partialEstimateLineItem: Partial<EstimateLineItem> = {
              ...action.estimateLineItem,
              ...mapToEstimateLineItem(activeTakeoff, drawing, estimateId, action.estimateLineItem),
              annotationGroupId: annotationGroup?.annotations.length > 0 ? annotationGroup.id : undefined,
            };

            //cant map assembly children wbs data until the child assembly items have been mapped.
            const estimateLineItem: EstimateLineItem = {
              ...this.mapWbs(partialEstimateLineItem, selectedNodesExtended),
            } as EstimateLineItem;
            
            //When auto fittings toggle is ON, AF preview ON and has a length based annotation that was drawing on the canvas,
            //Update fittings solutions properties with the line item pipe's properties and then dispatch an action to save the takeoff using the existing "createLineItemsAnnotations" action
            if (
              isAutoFittingsEnabled &&
              isFeatureDevAfPreviewEnabled &&
              estimateLineItem.annotationGroupId &&
              estimateLineItem.measureType === ItemMeasureType.Length
            ) {
              const fittingSolutionsCopy: Partial<EstimateLineItem>[] = cloneDeep(fittingsSolutions);
              this.updateLineItemFittingsSolutions(estimateLineItem, fittingSolutionsCopy);

              const lineItemsFittings = fittingSolutionsCopy as EstimateLineItem[];
              const annotationGroupCopy: AnnotationGroup<TakeoffAnnotation> = cloneDeep(annotationGroup);
              this.linkAnnotationsWithLineItemFittingSolutions(annotationGroupCopy, lineItemsFittings);

              return TakeoffOrchestratorAction.createLineItemsAnnotations({
                lineItems: [estimateLineItem, ...lineItemsFittings],
                annotationGroup: annotationGroupCopy,
              });
            }

            //When auto fittings generation has been ENABLED and has a length based annotation that was drawing on the canvas.
            //Dispatch an action to request for automatic fittings to be generated
            else if (
              isAutoFittingsEnabled &&
              estimateLineItem.annotationGroupId &&
              estimateLineItem.measureType === ItemMeasureType.Length
            ) {
              return AutomaticFittingsAction.getConnectorPoints({ estimateLineItem: estimateLineItem });
            }

            //When there are annotations associated with the line and auto fittings is DISABLED.
            //Dispatch an action to save the takeoff using the existing "createLineItemsAnnotations" action.
            else if (estimateLineItem.annotationGroupId) {
              return TakeoffOrchestratorAction.createLineItemsAnnotations({
                lineItems: [estimateLineItem],
                annotationGroup: annotationGroup,
              });
            }

            //When there are no annotations associated with the line.
            //Dispatch an action to save the takeoff outside of the saga flow (for now).
            else {
              if (estimateLineItem.isAssembly) {
                return EstimateTakeoffAction.createAssembly({ assembly: estimateLineItem });
              } else {
                return EstimateTakeoffAction.createLineItem({ item: estimateLineItem });
              }
            }
          })
        );
      })
    )
  );

  /**
   * This effect receives the original line item and any auto fitting lines that were generated by the automatic fittings feature.
   * The responsibility of the effect is to dispatch the action to listen for generated items and save the line using the existing "createLineItemsAnnotations" action.
   **/
  createLineItemsWithAutoFittings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutomaticFittingsAction.generateLineItemFittingsSuccess),

      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(([action, _]) => action),

      withLatestFrom(this.stateService.currentAnnotation$),
      map(([action, annotations]) =>
        TakeoffOrchestratorAction.createLineItemsAnnotations({
          lineItems: [action.estimateLineItem, ...action.automaticFittings],
          annotationGroup: annotations,
        })
      )
    )
  );

  takeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TakeoffOrchestratorAction.takeoffCreated,
        EstimateTakeoffAction.createLineItemSuccess,
        EstimateTakeoffAction.createAssemblySuccess
      ),
      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(() => CoreTakeoffAction.takeoffCommitSuccess())
    )
  );

  takeoffError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TakeoffOrchestratorAction.takeoffError,
        EstimateTakeoffAction.estimateTakeoffError,
        EstimateTakeoffAction.setIsLineItemDescriptionUniqueError
      ),
      withLatestFrom(this.stateService.featureDevRefactorTakeoff$),
      filter(([_, featureDevRefactorTakeoff]) => !!featureDevRefactorTakeoff),
      map(() => CoreTakeoffAction.takeoffCommitFailure())
    )
  );

  private mapWbs(
    estimateLineItem: Partial<EstimateLineItem>,
    wbsNodesExtended: WbsNodeExtended[]
  ): Partial<EstimateLineItem> {
    this.takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem as EstimateLineItem, wbsNodesExtended);
    return estimateLineItem;
  } 
   
  private updateLineItemFittingsSolutions(
    estimateLineItem: EstimateLineItem,
    lineItemsfittings: Partial<EstimateLineItem>[]
  ) {
    lineItemsfittings.forEach((lineFitting: EstimateLineItem) => {
      lineFitting.itemDescription = lineFitting.itemDescription.concat(` | ${estimateLineItem.itemDescription}`);
      if (estimateLineItem.sizeString) {
        lineFitting.itemDescription = lineFitting.itemDescription.concat(` | ${estimateLineItem.sizeString}`);
      }

      lineFitting.estimateId = estimateLineItem.estimateId;
      lineFitting.drawingId = estimateLineItem.drawingId;
      lineFitting.wbsMetadata = estimateLineItem.wbsMetadata;
      lineFitting.workBreakdown1 = estimateLineItem.workBreakdown1;
      lineFitting.workBreakdown2 = estimateLineItem.workBreakdown2;
      lineFitting.workBreakdown3 = estimateLineItem.workBreakdown3;
      lineFitting.workBreakdown4 = estimateLineItem.workBreakdown4;
    });
  }

  private linkAnnotationsWithLineItemFittingSolutions(
    annotationGroup: AnnotationGroup<TakeoffAnnotation>,
    lineItemsFittings: EstimateLineItem[]
  ) {
    lineItemsFittings.forEach((lineItem) => {
      const annotationToBeLinked = annotationGroup.annotations.find(
        (annotation) => annotation.id === lineItem.annotationId
      );
      if (annotationToBeLinked) {
        annotationToBeLinked.takeoffId = lineItem.id;
      }
    });
  }
}


