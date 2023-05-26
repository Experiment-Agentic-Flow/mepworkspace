import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import cloneDeep from 'lodash/cloneDeep';
import { of } from 'rxjs';
import { catchError, filter, map, mergeMap, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';

import * as AutomaticFittingsActions from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';

import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  BuildingDataSearchService,
  UpdateFittingItemLaborViewModel,
} from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { EstimateActions as HcuiEstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { CustomSizeAdded, PicklistsActionTypes } from '@hcworkspace/hcui/legacy/picklist/data-access';
import {
  CollapseTicksheetPanel,
  TakeoffActionTypes,
  TakeoffSetCustomSize,
} from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { HcuiProjectsActions } from '@hcworkspace/hcui/projects/data-access';
import { PriceLaborPayload, PriceLaborService } from '@hcworkspace/hcui/shared/feature';
import {
  ApplyPricingUpdateSuccess,
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  SummaryActionTypes,
} from '@hcworkspace/hcui/summary/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WbsTreeFilter, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsActionTypes, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import * as ItemManagerActions from '@hcworkspace/hcui/item-manager/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private annotationsFacade: AnnotationsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private drawingFacade: DrawingsFacade,
    private priceLaborService: PriceLaborService,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService,
    private buildingDataSearchService: BuildingDataSearchService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private wbsFacade: WbsFacade,
    private estimatesFacade: HcuiEstimatesFacade
  ) {}

  navigateFromEstimateSelectedToDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectEstimate),
      switchMap(() => {
        return of(new CollapseTicksheetPanel(false));
      }),
      tap(() => {
        this.router.navigate(['drawings'], { state: { waitForResolver: true } });
      })
    )
  );

  navigateToDrawings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.createEstimateSuccess),
        tap(() => {
          this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );

  navigateToProjectEstimates$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.createProjectSuccess),
        tap((action: any) => {
          this.router.navigate([`./${action.payload.id}/estimates`], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );

  customSizeAdded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PicklistsActionTypes.CustomSizeAdded),
      map((action: CustomSizeAdded) => {
        return new TakeoffSetCustomSize(action.sizeId);
      })
    )
  );

  apiError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CloseoutActionTypes.ApiErrorCloseout,
          EstimateActions.apiErrorEstimates,
          TakeoffActionTypes.ApiErrorTakeoff
        ),
        withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
        filter(([action, authed]) => authed === true),
        tap(([errorString, auth]: [any, boolean]) => {
          this.navigateApiError(errorString);
        })
      ),
    { dispatch: false }
  );

  priceUpdateApplied$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.ApplyPricingUpdateSuccess),
      map((action: ApplyPricingUpdateSuccess) => EstimateActions.loadEstimate({ id: action.payload }))
    )
  );

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadContacts),
      map(() => ContactsLoadContactsAction())
    )
  );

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

  laborUnitsChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.changeLaborUnits),
      switchMap((action) => {
        return this.estimateLineItemSummaryService
          .getEstimateLineItemsForPriceUpdate(action.estimate.id, [Catalog.BuildingData])
          .pipe(
            switchMap((estimateLineItems) => {
              if (estimateLineItems?.length > 0) {
                const updateFittingItems = estimateLineItems.map(
                  (lineItem) =>
                    <UpdateFittingItemLaborViewModel>{
                      id: lineItem.itemId,
                      size: lineItem.sizeString,
                    }
                );
                return this.buildingDataSearchService
                  .getFittingItemsLaborByLaborUnits(action.estimate.laborUnits, updateFittingItems)
                  .pipe(
                    switchMap((updatedFittingItems) => {
                      const updateEstimateLineItems = estimateLineItems.map((lineItem) => {
                        const updatedFittingItem = updatedFittingItems.find(
                          (updatedFittingItem) =>
                            updatedFittingItem.id === lineItem.itemId && updatedFittingItem.size === lineItem.sizeString
                        );
                        return <EstimateLineItemPriceUpdate>{ ...lineItem, labor: updatedFittingItem.laborHours };
                      });

                      return this.estimateLineItemSummaryService.applyEstimateLineItemsForPriceUpdate(
                        action.estimate.id,
                        updateEstimateLineItems
                      );
                    })
                  );
              } else {
                return of(true);
              }
            }),
            catchError(() => of(false)),
            mergeMap((laborUpdated) => {
              if (laborUpdated) {
                return this.estimateLineItemsLaborUpdated();
              } else {
                return this.revertEditedEstimateLaborUnits(action.estimate, action.oldLaborUnits);
              }
            })
          );
      })
    )
  );

  updateEstimates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadEstimatesSuccess),
      map((action) => {
        const allEstimates: HcuiEstimate[] = cloneDeep(action.estimates);
        allEstimates.forEach((estimate: HcuiEstimate) => {
          if (estimate.workBreakdownTreeList.length === 0) {
            return this.updateEstimateWbsTreeList(estimate);
          } else {
            return of(estimate);
          }
        });
        return EstimateActions.updateEstimates({ updatedEstimates: allEstimates });
      })
    )
  );

  selectOrCreateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectEstimate, EstimateActions.createEstimateSuccess),
      mergeMap(() => [
        LayersActions.initializeEstimateTree(),
        AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        ItemManagerActions.clearSelectedFavorite(),
      ])
    )
  );

  clearDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.clearSelectedEstimate),
      map((action) => {
        return new DrawingsActions.ClearDrawings();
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

  clearNodesFromNodeSolver$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsActionTypes.ClearDrawings),
      map((_) => {
        return AutomaticFittingsActions.clearNodes();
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
        this.licenseFacade.featureDevAddTakeoffSaga$,
        this.annotationsFacade.currentAnnotation$,
        this.licenseFacade.featureDevRefactorTakeoff$
      ),
      filter(
        ([_, featureAutomaticFittings, , , isDevTakeoffRefactor]) =>
          featureAutomaticFittings === true && !isDevTakeoffRefactor
      ),
      map(([action, _, isAddTakeoffSagaEnabled, annotationGroup]) => {
        const lineItemsToCreate = [action.estimateLineItem, ...action.automaticFittings];
        if (isAddTakeoffSagaEnabled) {
          return TakeoffOrchestratorActions.saveTakeoff({
            lineItems: lineItemsToCreate,
            annotationGroup: annotationGroup,
          });
        }
        return EstimateTakeoffActions.createLineItems({ lineItems: lineItemsToCreate });
      })
    )
  );

  createLineItemsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItemsSuccess),
      mergeMap((action) => {
        //get the first item in the list, but all the items should have the wbs populated with the same values
        const estimateLineItem = action.lineItems[0];
        return [
          WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: estimateLineItem }),
          GraphicalTakeoffActions.saveAnnotations(),
        ];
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

  deleteAllEstimatesFromJustDeletedProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.deleteProjectSuccess),
      mergeMap((action) => {
        return [
          HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: action.payload }),
          ProjectsActions.deleteProjectFinished(),
        ];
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

  createProjectFromEstimateCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.manageEstimateWithNewProject),
      map((action) => {
        return HcuiProjectsActions.createProjectFromEstimateCreation(action.pendingEstimate.name);
      })
    )
  );

  failedCreateProjectFromEstimateCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProjectError),
      map((action) => {
        return HcuiEstimateActions.failedProjectCreationFromManageEstimate();
      })
    )
  );

  createEstimateWhenNewProjectWasCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiProjectsActions.createProjectFromEstimateCreationSuccess),
      withLatestFrom(this.estimatesFacade.pendingEstimate$, this.estimatesFacade.pendingEstimateMode$),
      filter(([action, pendingEstimate, pendingEstimateMode]) => pendingEstimateMode === PendingEstimateMode.Create),
      mergeMap(([action, pendingEstimate, pendingEstimateMode]) => {
        const newPendingEstimate = { ...pendingEstimate };
        newPendingEstimate.projectId = action.payload.id;
        pendingEstimate = newPendingEstimate;
        return [
          ProjectsActions.selectProject(action.payload.id),
          EstimateActions.createEstimate({ estimate: pendingEstimate }),
          WbsActions.resetUsedWorkBreakdowns(),
        ];
      })
    )
  );

  editEstimateWhenNewProjectWasCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiProjectsActions.createProjectFromEstimateCreationSuccess),
      withLatestFrom(this.estimatesFacade.pendingEstimate$, this.estimatesFacade.pendingEstimateMode$),
      filter(([action, pendingEstimate, pendingEstimateMode]) => pendingEstimateMode === PendingEstimateMode.Edit),
      map(([action, pendingEstimate, pendingEstimateMode]) => {
        pendingEstimate.projectId = action.payload.id;

        return EstimateActions.editEstimate({ estimate: pendingEstimate });
      })
    )
  );

  takeoffWithSagaCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.takeoffCreated),
      mergeMap((action) => {
        return [
          EstimateTakeoffActions.saveLineItemsBySagaSuccess({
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
        return GraphicalTakeoffActions.saveTakeoffBySagaCompleted();
      })
    )
  );

  takeoffWithSagaError$ = createEffect(() =>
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
          EstimateTakeoffActions.saveTakeoffBySagaError(),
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
      map(() => {
        //call linkAnnotationSuccess with empty annotation group object because the functionality is still in development
        var annotationGroup: AnnotationGroup = <any>{};
        return AnnotationsActions.linkAnnotationSuccess(annotationGroup);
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

  linkLineItemAnnotationFailed$ = createEffect(() => 
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.linkLineItemAnnotationError),
      withLatestFrom(this.licenseFacade.featureLinkUnlinkAnnotation$),
      filter(([_, isLinkUnlinkAnnotationEnabled]) => isLinkUnlinkAnnotationEnabled),
      map(() => {
        return AnnotationsActions.linkAnnotationError();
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

  navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }

  //after all estimates are loaded: set the workBreakdownTreeList in state
  private updateEstimateWbsTreeList(estimate: HcuiEstimate) {
    const wbsFilter: WbsTreeFilter = {
      industry: estimate.industry,
      region: estimate.region,
      tier: Tier.Base,
    };

    return this.wbsFacade
      .getRegionalWbsReferenceDataByTierAndIndustry(wbsFilter)
      .pipe(take(1))
      .subscribe((wbsReferenceData) => {
        const correspondingRefTrees = wbsReferenceData.map((wbsTree) => {
          return <WorkBreakdownTree>{
            id: wbsTree.treeId,
            name: wbsTree.treeName,
            color: wbsTree.color,
          };
        });
        estimate.workBreakdownTreeList = correspondingRefTrees;
        return estimate;
      });
  }

  private estimateLineItemsLaborUpdated() {
    return [EstimateActions.changeLaborSavingStatus({ change: false })];
  }

  private revertEditedEstimateLaborUnits(estimate: Estimate, oldLaborUnits: LaborUnits) {
    estimate.laborUnits = oldLaborUnits;
    this.toastService.error(this.translocoService.translate('estimates.laborUnitsUpdateError'));

    return [
      EstimateActions.revertEditedEstimateLaborUnits({ estimate }),
      EstimateActions.changeLaborSavingStatus({ change: false }),
    ];
  }
}
