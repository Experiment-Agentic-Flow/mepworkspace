import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import cloneDeep from 'lodash/cloneDeep';
import { combineLatest, distinctUntilChanged, filter, take, withLatestFrom } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

@Component({
  selector: 'mep-hcui-all-estimate-grid',
  templateUrl: './all-estimate-grid.component.html',
  styleUrls: ['./all-estimate-grid.component.scss'],
})
export class HcuiAllEstimateGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  allEstimates: EstimateInfo[] = [];
  hideCreateEstimateButton = false;
  hideEditEstimateButton = false;
  private readonly destroy: DestroyRef = inject(DestroyRef);
  isDataLoaded: boolean = false;
  isManageEstimatePopUpVisible: boolean;
  estimateViewModel: HcuiEstimateViewModel;
  isNewEstimate: boolean;
  user: string;
  projectId: string;
  selectedEstimateId: string;
  isSelectedEstimateProjectDeleted = false;

  constructor(
    private gridConfig: AllEstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private stateService: StateService,
    private route: ActivatedRoute,
    private translocoService: TranslocoService,
    private mepDialog: MepDialogService,
    private projectsApi: ProjectsApi
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';

    this.stateService.userId$.pipe(take(1)).subscribe((userId) => {
      this.gridOptions.stateStoring.storageKey = `all-estimates-user-state-${userId}`;
    });
  }

  ngOnInit(): void {
    this.estimatesFacade.clearSelectedEstimate();
    this.projectsApi.resetSelectedProject();
    this.estimatesFacade.allEstimatesInfo$
      .pipe(
        withLatestFrom(this.estimatesFacade.loaded$),
        filter(([, loaded]) => loaded === true),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([allEstimates, loaded]) => {
        this.allEstimates = allEstimates;
        this.isDataLoaded = true;
      });

    combineLatest([this.estimatesFacade.selectedEstimate$, this.estimatesFacade.isOnManageEstimate$])
      .pipe(
        filter(([selectedEstimate, isOnManageEstimate]) => !!selectedEstimate && isOnManageEstimate),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([selectedEstimate, _]) => {
        this.setEstimateViewModelAndProjectIdFromSelectedEstimate(selectedEstimate);
        this.isManageEstimatePopUpVisible = true;
      });
    this.user = this.route.snapshot.data['user'];

    combineLatest([
      this.projectsApi.deletedProjectsIds$,
      this.estimatesFacade.selectedEstimateProjectId$,
      this.estimatesFacade.isOnManageEstimate$,
    ])
      .pipe(
        filter(
          ([_, selectedEstimateProjectId, isOnManageEstimate]) => !!selectedEstimateProjectId && !isOnManageEstimate
        ),
        distinctUntilChanged(
          (
            [prevDeletedProjectsIds, prevSelectedEstimateProjectId],
            [currDeletedProjectsIds, currSelectedEstimateProjectId]
          ) => {
            // Check if selectedEstimateProjectId is different, the length or content of the deletedProjectsIds array are different
            return !(
              prevSelectedEstimateProjectId !== currSelectedEstimateProjectId ||
              prevDeletedProjectsIds.length !== currDeletedProjectsIds.length ||
              prevDeletedProjectsIds.some((item, index) => item !== currDeletedProjectsIds[index])
            );
          }
        ),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(([deletedProjectsIds, selectedEstimateProjectId]) => {
        if (deletedProjectsIds.includes(selectedEstimateProjectId)) {
          this.isSelectedEstimateProjectDeleted = true;
          this.showEstimateUnavailableDialog();
        }
      });
  }

  onCreateEstimate() {
    this.isNewEstimate = true;
    this.estimateViewModel = new HcuiEstimateViewModel(this.user);
    this.isManageEstimatePopUpVisible = true;
  }

  onEditEstimate(estimate: HcuiEstimateViewModel) {
    this.estimatesFacade.setIsOnManageEstimate(true);
    this.estimatesFacade.selectEstimate(estimate.id);
  }

  onClosePopup() {
    this.isManageEstimatePopUpVisible = false;
    this.isNewEstimate = false;
    this.estimatesFacade.clearSelectedEstimate();
    this.estimatesFacade.setIsOnManageEstimate(false);
  }

  private setEstimateViewModelAndProjectIdFromSelectedEstimate(estimate: HcuiEstimate) {
    const selectedEstimate = cloneDeep(estimate);
    this.estimateViewModel = selectedEstimate;
    this.projectId = selectedEstimate.projectId ?? NO_PROJECT;
  }

  onRowDblClick(estimate: HcuiEstimateViewModel) {
    const isEstimateUnavailableReopened =
      this.selectedEstimateId === estimate.id && this.isSelectedEstimateProjectDeleted;
    if (isEstimateUnavailableReopened) {
      this.showEstimateUnavailableDialog();
    } else {
      this.selectedEstimateId = estimate.id;
      this.estimatesFacade.selectEstimate(estimate.id);
    }
  }

  private showEstimateUnavailableDialog() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate('mepEstimates.estimateUnavailable.title'),
      message: this.translocoService.translate('mepEstimates.estimateUnavailable.message'),
      primaryButtonText: this.translocoService.translate('mepEstimates.estimateUnavailable.okButtonMessage'),
      dialogWidth: '475px',
      useInnerHTML: true,
    });

    const estimateUnavailableDialog = this.mepDialog.customDialog(dialogOptions);

    estimateUnavailableDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.estimatesFacade.clearSelectedEstimate();
      }
    });
  }
}
