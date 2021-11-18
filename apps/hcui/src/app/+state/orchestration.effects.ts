import * as EstimateTakeoffActions from '@hcworkspace/hcui/estimate-takeoff/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as LayersActions  from '@hcworkspace/shared/layers/data-access';
import * as DrawingsActions from '@hcworkspace/shared/drawings/data-access';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo, map, switchMap, withLatestFrom, mergeMap, catchError, take, skipUntil} from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { of } from 'rxjs';

import { EstimateActions } from '@hcworkspace/shared/estimates/data-access';
import { createProjectSuccess } from '@hcworkspace/hcui/projects/data-access'
import { CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';

import {
  TakeoffActionTypes,
  CollapseTicksheetPanel,
  TakeoffSetCustomSize,
} from '@hcworkspace/hcui/old-takeoff/data-access';
import { PicklistsActionTypes, CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared/contacts/data-access';
import { RouterNavigationAction, ROUTER_NAVIGATION, ROUTER_REQUEST, ROUTER_NAVIGATED } from '@ngrx/router-store';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  ApplyPricingUpdateSuccess,
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  SummaryActionTypes,
} from '@hcworkspace/hcui/summary/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade, TokenRefreshSuccess } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade, RestLicenseService } from '@hcworkspace/shared/mep-license/data-access';
import { PriceLaborService, PriceLaborPayload } from '@hcworkspace/hcui/shared/feature';
import { Catalog, EstimateLineItem, LaborUnits, Tier, WbsNode, WbsTreeFilter, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import {
  BuildingDataSearchService,
  UpdateFittingItemLaborViewModel,
} from '@hcworkspace/shared/content-providers/building-data/data-access';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import {
 MepAuthenticateActionTypes
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { Estimate } from '@hcworkspace/shared/estimates/model';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private drawingFacade: DrawingsFacade,
    private priceLaborService: PriceLaborService,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService,
    private buildingDataSearchService: BuildingDataSearchService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private licenseService: RestLicenseService,
    private wbsFacade: WbsFacade,
    private layersStateService: SharedLayerStateService
  ) {}

  updateLicenseAccessToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.TokenRefreshSuccess),
      withLatestFrom(this.licenseFacade.license$),
      skipUntil(this.licenseFacade.loaded$.pipe(filter(loaded => !!loaded))),
      switchMap(([action, _]) => {
        const oldAccessToken = (action as TokenRefreshSuccess).payload.expiredToken.accessToken;
        return this.licenseService.updateAccessToken(oldAccessToken);
      })
    ),
    { dispatch: false}
  )

  
  navigateFromEstimateSelectedToDrawings$ = createEffect(() => this.actions$.pipe(
    ofType(EstimateActions.selectEstimate),
    switchMap(() => {
      return of(new CollapseTicksheetPanel(false));
    }),
    tap(() => {
      this.router.navigate(['drawings'], { state: { waitForResolver: true } });
    })
  ));

  
  navigateToDrawings$ = createEffect(() => this.actions$.pipe(
    ofType(EstimateActions.createEstimateSuccess),
    switchMapTo(this.licenseFacade.featureDrawingList$),
    tap((featureDrawingList) => {
      if (featureDrawingList) {
        this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
      } else {
        this.router.navigate(['drawings'], { state: { waitForResolver: false } });
      }
    })
  ), { dispatch: false });

  
  navigateToProjectEstimates$ = createEffect(() => this.actions$.pipe(
    filter(
      (action) => action.type === createProjectSuccess.type
    ),
    tap((action: any) => {
      this.router.navigate([`./estimates/${action.payload.id}`], { state: { waitForResolver: false } });
    })
  ), { dispatch: false });

  
  customSizeAdded$ = createEffect(() => this.actions$.pipe(
    ofType(PicklistsActionTypes.CustomSizeAdded),
    map((action: CustomSizeAdded) => {
      return new TakeoffSetCustomSize(action.sizeId);
    })
  ));

  
  apiError$ = createEffect(() => this.actions$.pipe(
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
  ), { dispatch: false });

  
  priceUpdateApplied$ = createEffect(() => this.actions$.pipe(
    ofType(SummaryActionTypes.ApplyPricingUpdateSuccess),
    map((action: ApplyPricingUpdateSuccess) => EstimateActions.loadEstimate({id: action.payload}))
  ));

  
  activateEstimateTakeoff$ = createEffect(() => this.actions$.pipe(
    ofType(ROUTER_NAVIGATION),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    filter(({ url }) => {
      return url.startsWith('/estimate-takeoff');
    }),
    map(() => EstimateTakeoffActions.setActivateTakeoff({ activated: true }))
  ));

  
  deactivateEstimateTakeoff$ = createEffect(() => this.actions$.pipe(
    ofType(ROUTER_REQUEST),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    filter(({ url }) => {
      return !url.startsWith('/estimate-takeoff');
    }),
    map(() => EstimateTakeoffActions.setActivateTakeoff({ activated: false }))
  ));

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadContacts),
      map(() => ContactsLoadContactsAction())
    )
  );

  
  hideOpenedSlidersAndTakeoffButton$ = createEffect(() => this.actions$.pipe(
    ofType(ROUTER_NAVIGATED),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    filter(({ url }) => {
      return url.startsWith('/estimate-takeoff') || url.startsWith('/graphical-takeoff');
    }),
    mergeMap(() => [
      EstimateTakeoffActions.clearSelectedLineItem(),
      EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened: false }),
      WbsActions.toggleManageWbsSlider({ isOpened: false }),
    ])
  ));

  
  graphicalQuantityChanged$ = createEffect(() => this.actions$.pipe(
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
            selectedEstimateLineItem.priceLaborUnit
          )
        )
        .pipe(
          map((response) => {
            return EstimateTakeoffActions.graphicalQuantityChanged({ priceLaborQuantity: response });
          })
        );
    })
  ));

  
  laborUnitsChanged$ = createEffect(() => this.actions$.pipe(
    ofType(EstimateActions.changeLaborUnits),
    switchMap(action => {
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
              return this.revertEditedEstimateLaborUnits(
                action.estimate,
                action.oldLaborUnits
              );
            }
          })
        );
    })
  ));

  cacheLineItemToCreate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.cacheLineItemToCreate),
      map((action) => {
        return WbsActions.setOrCreateWorkBreakdown({ node: action.node });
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
          }
          else {
            return of(estimate);
          }
        });
        return EstimateActions.updateEstimates({updatedEstimates: allEstimates});
      })
    ));

  selectOrCreateEstimate$ = createEffect(() =>
  this.actions$.pipe(
    ofType(EstimateActions.selectEstimate, EstimateActions.createEstimateSuccess),
    withLatestFrom(this.layersStateService.featureLayers$),
    filter(([action, layersFeature]) => layersFeature),
    map((action) => {
      return LayersActions.initializeEstimateTree();
    })
  ));

  clearDrawings$ = createEffect(() =>
  this.actions$.pipe(
    ofType(EstimateActions.clearSelectedEstimate),
    map((action) => {
      return new DrawingsActions.ClearDrawings();
    })
  ));

  // populates the wbsMetadata for the current lineItem and then the lineItem create request will be executed
  populateAndCreateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.setLastUserWbsNode, WbsActions.createNodeSuccess),
      withLatestFrom(this.estimateTakeoffFacade.estimateItemToCreate$),
      filter(([action, estimateItem]) => estimateItem != null),
      map(([action, estimateItem]) => {
        if (action.node && estimateItem) {
          this.buildWbsMetadataForItems(estimateItem, action.node);
        }
        return EstimateTakeoffActions.createLineItem({ item: estimateItem });
      })
    )
  );

  createLineItemSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.createLineItemSuccess),
      withLatestFrom(this.licenseFacade.featureProWBS$),
      filter(([_, featureProWBS]) => featureProWBS === true),
      map(([action]) => {
        return WbsActions.setLastUsedWorkBreakdowns({ estimateLineItem: action.item });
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

    return this.wbsFacade.getRegionalWbsReferenceDataByTierAndIndustry(wbsFilter).pipe(
      take(1)).
      subscribe((wbsReferenceData) => {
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
    return [EstimateActions.changeLaborSavingStatus({change: false})];
  }

  private revertEditedEstimateLaborUnits(
    estimate: Estimate,
    oldLaborUnits: LaborUnits
  ) {
    estimate.laborUnits = oldLaborUnits;
    this.toastService.error(this.translocoService.translate('estimates.laborUnitsUpdateError'));

    return [
      EstimateActions.revertEditedEstimateLaborUnits({estimate}),
      EstimateActions.changeLaborSavingStatus({change: false}),
    ];
  }

  private buildWbsMetadataForItems(estimateLineItem: EstimateLineItem, node: WbsNode) {
    this.buildWbsMetadata(estimateLineItem, node);
    if (estimateLineItem.isAssembly) {
      estimateLineItem.children?.forEach((item) => {
        this.buildWbsMetadata(item, node);
      });
    }
  }

  private buildWbsMetadata(estimateLineItem: EstimateLineItem, node: WbsNode) {
    estimateLineItem.workBreakdown1 = node.nodeName;
    estimateLineItem.wbsMetadata = {};
    estimateLineItem.wbsMetadata['workBreakdown1'] = {
      nodeId: node.id,
      forestId: node.forestId,
      treeId: node.treeId,
    };
  }
}
