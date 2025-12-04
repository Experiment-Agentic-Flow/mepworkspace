import { inject, Injectable } from '@angular/core';
import { CoreTakeoffAction, CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { mapToEstimateLineItem } from '@hcworkspace/hcui/takeoff/orchestrator/util';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import * as EstimateTakeoffAction from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of, zip } from 'rxjs';
import { map, switchMap, take } from 'rxjs/operators';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '../../application-services/state.service';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import * as TakeoffOrchestratorAction from '../takeoff-orchestrator.actions';

// This effect would be removed as handling would remain within the assembly takeoff effects
@Injectable()
export class EditLineItemOrchestratorEffects {

  private readonly hcuiWbsApi = inject(HcuiWbsApi);

  constructor(
    private actions$: Actions,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private takeoffWbsBuilderService: TakeoffWbsBuilderService,
    private stateService: TakeoffOrchestratorDataAccessStateServiceInterface
  ) {}

  /**
   * This effect receives a partial line item from a specialized library that has added relevant data to the line item.
   * The responsibility of the effect is to continue to build the line by mapping the remaining information from:
   * core takeoff, annotation, drawing, estimate and WBS data.
   **/
  // editEstimateLineItem$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(TakeoffOrchestratorAction.editLineItem),
  //     switchMap((action) => {
  //       return zip(
  //         this.coreTakeoffFacade.activeTakeoff$,
  //         this.stateService.selectedDrawing$,
  //         this.stateService.selectedEstimateId$,
  //         of(this.hcuiWbsApi.selectedTags())
  //       ).pipe(take(1),
  //         map(([activeTakeoff, drawing, estimateId, selectedTags]) => {
  //           const partialEstimateLineItem: Partial<EstimateLineItem> = {
  //             ...action.estimateLineItem,
  //             ...mapToEstimateLineItem(activeTakeoff, drawing, estimateId, action.estimateLineItem),
  //             annotationGroupId: action.estimateLineItem.annotationGroupId || undefined,
  //           };

  //           //cant map assembly children wbs data until the child assembly items have been mapped.
  //           const estimateLineItem: EstimateLineItem = {
  //             ...this.mapWbs(partialEstimateLineItem, selectedTags),
  //           } as EstimateLineItem;

  //           if (estimateLineItem.isAssembly) {
  //             return EstimateTakeoffAction.editAssembly({ assembly: estimateLineItem });
  //           } else {
  //             //Only Edit Assembly has been implemented so far
  //             return EstimateTakeoffAction.estimateTakeoffError();
  //           }
  //         })
  //       );
  //     })
  //   )
  // );

  // editEstimateLineItemSuccess$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(
  //       EstimateTakeoffAction.editAssemblySuccess
  //     ),
  //     map(() => CoreTakeoffAction.takeoffEditSuccess())
  //   )
  // );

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

  // private mapWbs(
  //   estimateLineItem: Partial<EstimateLineItem>,
  //   wbsNodesExtended: WbsNodeExtended[]
  // ): Partial<EstimateLineItem> {
  //   this.takeoffWbsBuilderService.setWbsPropertiesForLineItem(estimateLineItem as EstimateLineItem, wbsNodesExtended);
  //   return estimateLineItem;
  // }

}


