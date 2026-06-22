import { inject, Injectable } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItemMapperService } from '@hcworkspace/hcui/takeoff/orchestrator/util';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { TakeoffAnnotation, TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import * as EstimateTakeoffAction from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { EstimateLineItemMapper } from '@hcworkspace/takeoff/estimate/util';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { cloneDeep } from 'lodash';
import { of, zip } from 'rxjs';
import { map, switchMap, take } from 'rxjs/operators';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '../../application-services/state.service';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import * as TakeoffOrchestratorAction from '../takeoff-orchestrator.actions';
import { generateLineItem } from '../takeoff-orchestrator.actions';
import { TakeoffOrchestratorFacade } from '../takeoff-orchestrator.facade';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';

@Injectable()
export class GenerateLineItemOrchestratorEffects {
  private readonly hcuiWbsApi = inject(HcuiWbsApi);
  private readonly lineItemMapper = inject(EstimateLineItemMapperService);
  private readonly actions$ = inject(Actions);
  private readonly coreTakeoffApi = inject(CoreTakeoffApi);
  private readonly automaticFittingsFacade = inject(AutomaticFittingsFacade);
  private readonly takeoffWbsBuilderService = inject(TakeoffWbsBuilderService);
  private readonly stateService = inject(TakeoffOrchestratorDataAccessStateServiceInterface);
  private readonly takeoffOrchestrator = inject(TakeoffOrchestratorFacade);
  private readonly assemblyMapperService = inject(AssemblyMapperService);
  private readonly estimateLineItemMapper = inject(EstimateLineItemMapper);
  private readonly estimateTakeoffApi = inject(EstimateTakeoffApi);

  constructor() {}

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
          this.coreTakeoffApi.activeTakeoff$,
          this.stateService.selectedDrawing$,
          this.stateService.selectedEstimateId$,
          of(this.hcuiWbsApi.suggestedTags()),
          this.automaticFittingsFacade.isFittingGenerationEnabled$,
          this.automaticFittingsFacade.fittingsSolutions$,
          of(this.takeoffOrchestrator.takeoffAnnotationGroups())
        ).pipe(
          take(1),
          map(
            ([
              activeTakeoff,
              drawing,
              estimateId,
              suggestedTags,
              isAutoFittingsEnabled,
              fittingsSolutions,
              takeoffAnnotationGroups,
            ]) => {
              const firstAnnotationGroup = takeoffAnnotationGroups?.[0];
              const measurementId = firstAnnotationGroup
                ? ('multiPageId' in firstAnnotationGroup && firstAnnotationGroup.multiPageId) || firstAnnotationGroup.id
                : undefined;
              const annotationSourceName =
                firstAnnotationGroup && 'sourceName' in firstAnnotationGroup && firstAnnotationGroup.sourceName;

              action.estimateLineItem.drawingId = firstAnnotationGroup?.drawingId; // In MPR we give the line item the drawingId of the first annotation group

              const partialEstimateLineItem: Partial<EstimateLineItem> = {
                ...action.estimateLineItem,
                ...this.lineItemMapper.mapToEstimateLineItem(
                  activeTakeoff,
                  drawing,
                  estimateId,
                  action.estimateLineItem
                ),
                annotationGroupId: measurementId,
                annotationProperties: { annotationSourceName },
              };

              if (action.estimateLineItem.itemDescription) {
                partialEstimateLineItem.itemDescription = action.estimateLineItem.itemDescription;
              }

              //cant map assembly children wbs data until the child assembly items have been mapped.
              const estimateLineItem: EstimateLineItem = {
                ...this.mapWbs(partialEstimateLineItem, suggestedTags),
              } as EstimateLineItem;

              //When auto fittings toggle is ON, AF preview ON and has a length based annotation that was drawing on the canvas,
              //Update fittings solutions properties with the line item pipe's properties and then dispatch an action to save the takeoff using the existing "createComponentLineItemsAnnotations" action or "createAssemblyLineItemsAnnotations" action
              if (
                isAutoFittingsEnabled &&
                estimateLineItem.annotationGroupId &&
                estimateLineItem.measureType === ItemMeasureType.Length
              ) {
                const fittingSolutionsCopy: Partial<EstimateLineItem>[] = cloneDeep(fittingsSolutions);
                this.updateLineItemFittingsSolutions(estimateLineItem, fittingSolutionsCopy);

                const lineItemsFittings = fittingSolutionsCopy as EstimateLineItem[];
                const annotationGroupsCopy = takeoffAnnotationGroups.map((group) => {
                  const copy = cloneDeep(group) as TakeoffAnnotationGroup;
                  copy.description = estimateLineItem.itemDescription;
                  return copy;
                });

                if (estimateLineItem.isAssembly) {
                  return TakeoffOrchestratorAction.createAssemblyLineItemAnnotations({
                    lineItem: estimateLineItem,
                    annotationGroups: annotationGroupsCopy,
                  });
                }

                return TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
                  lineItems: [estimateLineItem, ...lineItemsFittings],
                  annotationGroups: annotationGroupsCopy,
                });
              }

              //When there are annotations associated with the line and auto fittings is DISABLED.
              //Dispatch an action to save the takeoff using the existing "createComponentLineItemsAnnotations" action or "createAssemblyLineItemsAnnotations" action
              else if (estimateLineItem.annotationGroupId) {
                const annotationGroupsCopy = takeoffAnnotationGroups.map((group) => {
                  const copy = cloneDeep(group) as TakeoffAnnotationGroup;
                  copy.description = estimateLineItem.itemDescription;
                  return copy;
                });

                //Sets the estimateLineItemId when it has been linked to annotations during takeoff
                annotationGroupsCopy.forEach((groupCopy) => {
                  if (!groupCopy.estimateLineItemId) {
                    groupCopy.estimateLineItemId = estimateLineItem.id;
                    groupCopy.annotations.forEach((annotation) => {
                      (annotation as TakeoffAnnotation).takeoffId = estimateLineItem.id;
                    });
                  }
                });

                if (estimateLineItem.isAssembly) {
                  return TakeoffOrchestratorAction.createAssemblyLineItemAnnotations({
                    lineItem: estimateLineItem,
                    annotationGroups: annotationGroupsCopy,
                  });
                }

                return TakeoffOrchestratorAction.createComponentLineItemsAnnotations({
                  lineItems: [estimateLineItem],
                  annotationGroups: annotationGroupsCopy,
                });
              }

              //When there are no annotations associated with the line.
              //Dispatch an action to save the takeoff outside of the saga flow (for now).
              else {
                if (estimateLineItem.isAssembly) {
                  return EstimateTakeoffAction.createAssembly({
                    estimateId: estimateLineItem.estimateId,
                    request: {
                      header: this.assemblyMapperService.mapEstimateLineItemToNewAssemblyHeader(estimateLineItem),
                      components: (estimateLineItem.children ?? []).map((child) =>
                        this.estimateLineItemMapper.mapToNewAssemblyComponent(child)
                      ),
                    },
                  });
                } else {
                  return EstimateTakeoffAction.createLineItem({ item: estimateLineItem });
                }
              }
            }
          )
        );
      })
    )
  );

  takeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TakeoffOrchestratorAction.takeoffCreated,
        EstimateTakeoffAction.createLineItemSuccess,
        EstimateTakeoffAction.createAssemblySuccess
      ),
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
      lineFitting.wbsMetadata = estimateLineItem.wbsMetadata;
      lineFitting.workBreakdown1 = estimateLineItem.workBreakdown1;
      lineFitting.workBreakdown2 = estimateLineItem.workBreakdown2;
      lineFitting.workBreakdown3 = estimateLineItem.workBreakdown3;
      lineFitting.workBreakdown4 = estimateLineItem.workBreakdown4;
      lineFitting.workBreakdown5 = estimateLineItem.workBreakdown5;
      lineFitting.workBreakdown6 = estimateLineItem.workBreakdown6;
      lineFitting.annotationGroupId = estimateLineItem.annotationGroupId;
    });
  }
}
