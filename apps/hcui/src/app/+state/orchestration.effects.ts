import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import cloneDeep from 'lodash/cloneDeep';
import { of } from 'rxjs';
import { catchError, filter, map, mergeMap, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';

import { CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';

import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  BuildingDataSearchService,
  UpdateFittingItemLaborViewModel,
} from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { EstimateActions as HcuiEstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, ManageEstimatePageFrom, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { HcuiProjectsActions } from '@hcworkspace/hcui/projects/data-access';
import {
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  SummaryActionTypes,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { WbsEstimateFilter, WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WbsTreeFilter, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import * as ItemManagerActions from '@hcworkspace/hcui/item-manager/data-access';
import { AssembliesActions } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Guid } from 'guid-typescript';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService,
    private buildingDataSearchService: BuildingDataSearchService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private wbsFacade: WbsFacade,
    private estimatesFacade: HcuiEstimatesFacade,
    private licenseFacade: LicenseFacade
  ) { }

  navigateFromEstimateSelectedToDrawings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.selectEstimate),
        tap(() => {
          this.router.navigate(['drawings'], { state: { waitForResolver: true } });
        })
      ),
    { dispatch: false }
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

  apiError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CloseoutActionTypes.ApiErrorCloseout, EstimateActions.apiErrorEstimates),
        withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
        filter(([action, authed]) => authed === true),
        tap(([errorString, auth]: [any, boolean]) => {
          this.navigateApiError(errorString);
        })
      ),
    { dispatch: false }
  );

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadContacts),
      map(() => ContactsLoadContactsAction())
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

  createWbsForEstimates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateWithWbs),
      withLatestFrom(this.licenseFacade.featureProFixedWBS$, this.wbsFacade.customerForestId$),
      map(([action, isFeatureProFixed, customerForestId ]) => {
        const estimate = action.estimate;
        estimate.id = action.estimate.id ?? Guid.create().toString();
        var wbsEstimateFilter: WbsEstimateFilter = {
          industry: action.estimate.industry,
          tier: isFeatureProFixed ? Tier.Pro : Tier.Base,
          region: action.estimate.region,
          customerForestId: customerForestId,
          estimateId: estimate.id
        };

        return WbsActions.saveWbsForEstimate({ wbsEstimateFilter: wbsEstimateFilter, estimate: estimate });
      })
    )
  );

  createEstimateWhenWbsWasCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.saveWbsForEstimateSuccess),
      map((action) => {
        const newEstimate = action.estimate;
        newEstimate.id = action.estimate.id;
        newEstimate.workBreakdownTreeList = action.wbsEstimateTrees;

        return EstimateActions.createEstimate({ estimate: newEstimate });
      }
    )
  ));

  failedEstimateWithWbsCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.saveWbsForEstimateError),
      map((action) => {
        return HcuiEstimateActions.failedEstimateWithWbsCreation();
      })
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
      withLatestFrom(this.estimatesFacade.pendingEstimate$, this.estimatesFacade.pendingEstimateMode$, this.licenseFacade.featureEstimateLevelWBS$),
      filter(([action, pendingEstimate, pendingEstimateMode, featureEstimateLevelWBS]) => pendingEstimateMode === PendingEstimateMode.Create),
      mergeMap(([action, pendingEstimate, pendingEstimateMode, featureEstimateLevelWBS]) => {
        const newPendingEstimate = { ...pendingEstimate };
        newPendingEstimate.projectId = action.payload.id;
        pendingEstimate = newPendingEstimate;
        return [
          ProjectsActions.selectProject(action.payload.id),
          featureEstimateLevelWBS ?
            HcuiEstimateActions.createEstimateWithWbs({ estimate: pendingEstimate })
            : EstimateActions.createEstimate({ estimate: pendingEstimate })
        ];
      })
    )
  );

  editEstimateWhenNewProjectWasCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiProjectsActions.createProjectFromEstimateCreationSuccess),
      withLatestFrom(this.estimatesFacade.pendingEstimate$, this.estimatesFacade.pendingEstimateMode$, this.estimatesFacade.managedEstimatePageFrom$),
      filter(([action, pendingEstimate, pendingEstimateMode]) => pendingEstimateMode === PendingEstimateMode.Edit),
      map(([action, pendingEstimate, pendingEstimateMode, managedEstimatePageFrom]) => {
        pendingEstimate = { ...pendingEstimate, projectId: action.payload.id };
        //TODO: this is a hack to edit estimate from the all estimates page to call editEstimateFromAllEstimatesPage. This estimatesFacade.managedEstimatePageFrom$ should be removed in this refactor HON-25732

        return managedEstimatePageFrom === ManageEstimatePageFrom.AllEstimates
          ? HcuiEstimateActions.editEstimateFromAllEstimatesPage({ estimate: pendingEstimate })
          : EstimateActions.editEstimate({
            estimate: pendingEstimate,
            removeFromActiveEstimates: true, // this is needed to ensure that the UI list of estimates is updated when an estimate is moved to a different project
          });
      })
    )
  );

  getRootFoldersFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.getRootFoldersFailure, AssembliesActions.getRootFoldersEmpty),
        map((_) => {
          const error = this.translocoService.translate('takeoff.assemblyLibraryUnavailable');
          this.toastService.error('', 'toastError', 5000, [error]);
          this.router.navigate([this.router.url]);
        })
      ),
    { dispatch: false }
  );

  duplicateEstimateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.duplicateEstimateSuccess),
      mergeMap(() => {
        this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
        return [
          LayersActions.initializeEstimateTree(),
          AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          ItemManagerActions.clearSelectedFavorite()
        ];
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
