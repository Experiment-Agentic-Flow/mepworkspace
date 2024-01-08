import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import cloneDeep from 'lodash/cloneDeep';
import { EMPTY, of } from 'rxjs';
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
import { HcuiProjectsActions } from '@hcworkspace/hcui/projects/data-access';
import {
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  SummaryActionTypes,
} from '@hcworkspace/hcui/summary/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WbsTreeFilter, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsActionTypes } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import * as ItemManagerActions from '@hcworkspace/hcui/item-manager/data-access';
import { AssembliesActions } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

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
  ) {}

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

  clearDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.clearSelectedEstimate),
      map((action) => {
        return new DrawingsActions.ClearDrawings();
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
      withLatestFrom(this.estimatesFacade.pendingEstimate$, this.estimatesFacade.pendingEstimateMode$),
      filter(([action, pendingEstimate, pendingEstimateMode]) => pendingEstimateMode === PendingEstimateMode.Create),
      mergeMap(([action, pendingEstimate, pendingEstimateMode]) => {
        const newPendingEstimate = { ...pendingEstimate };
        newPendingEstimate.projectId = action.payload.id;
        pendingEstimate = newPendingEstimate;
        return [
          ProjectsActions.selectProject(action.payload.id),
          EstimateActions.createEstimate({ estimate: pendingEstimate }),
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
        pendingEstimate = { ...pendingEstimate, projectId: action.payload.id };

        return EstimateActions.editEstimate({
          estimate: pendingEstimate,
          // this is needed to ensure that the UI list of estimates is updated when an estimate is moved to a different project
          removeFromActiveEstimates: true,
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
      withLatestFrom(this.licenseFacade.featureDuplicateEstimate$),
      filter(([action, featureDuplicateEstimate]) => featureDuplicateEstimate === true),
      mergeMap(([action]) => {
        // if (action.duplicateEstimateInformation.estimate.projectId === null) {
        this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });

        if (action.isNewProject) {
          return [
            LayersActions.initializeEstimateTree(),
            AnnotationsActions.updateCurrentAdderOrElevationValue(null),
            ItemManagerActions.clearSelectedFavorite(),
            ProjectsActions.selectProjectOnDuplicate({
              id: action.duplicateEstimateInformation.estimate.projectId,
              name: action.duplicateEstimateInformation.estimate.name,
            }),
          ];
        }

        return [
          LayersActions.initializeEstimateTree(),
          AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          ItemManagerActions.clearSelectedFavorite(),
        ];
        // }
      })
    )
  );

  duplicateEstimateWithNewProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.duplicateEstimate),
      withLatestFrom(this.licenseFacade.featureDuplicateEstimate$),
      filter(([action, featureDuplicateEstimate]) => featureDuplicateEstimate === true),
      switchMap(([action]) => {
        if (action.isNewProject) {
          return of(
            ProjectsActions.selectProjectOnDuplicate({
              id: action.projectInfo.projectId,
              name: action.projectInfo.projectName,
            })
          );
        }
        return EMPTY;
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
