import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { combineLatest, filter, take, withLatestFrom } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-hcui-all-estimate-grid',
  templateUrl: './all-estimate-grid.component.html',
  styleUrls: ['./all-estimate-grid.component.scss'],
  standalone: false
})
export class HcuiAllEstimateGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  allEstimates: EstimateInfo[] = [];
  hideCreateEstimateButton = false;
  hideCopyEstimateTakeoffButton = false;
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
  isInvalidMcaaSnackbarVisible = false;
  invalidMcaaSnackbarConfig = null;

  constructor(
    private gridConfig: AllEstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private stateService: StateService,
    private route: ActivatedRoute,
    private projectsApi: ProjectsApi,
    private translocoService: TranslocoService
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';

    this.stateService.userId$.pipe(take(1)).subscribe((userId) => {
      this.gridOptions.stateStoring.storageKey = `all-estimates-user-state-${userId}`;
    });
    this.invalidMcaaSnackbarConfig = {
      id: SnackbarNames.CopyEstimateTakeoffInvalidMcaa,
      icon: 'ticons ticons-solid_alert',
      content: this.translocoService.translate('mepEstimates.copyEstimateWithMcaa.invalidMcaaToken'),
      type: 'snack-warning',
      okBtnText: this.translocoService.translate('mepEstimates.copyEstimateWithMcaa.addMcaaTokenBtn'),
      showCloseBtn: true
    }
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

  onRowDblClick(estimate: HcuiEstimateViewModel) {
    this.estimatesFacade.selectEstimate(estimate.id);
  }

  onCopyEstimateTakeoff(estimate: Estimate) {
    this.isInvalidMcaaSnackbarVisible = true;
  }

  onSnackbarAddMcaaTokenClicked() {
    throw new Error('Method not implemented.');
  }

  onInvalidMcaaSnackbarCloseClicked() {
    this.isInvalidMcaaSnackbarVisible = false;
  }

  private setEstimateViewModelAndProjectIdFromSelectedEstimate(estimate: HcuiEstimate) {
    const selectedEstimate = cloneDeep(estimate);
    this.estimateViewModel = selectedEstimate;
    this.projectId = selectedEstimate.projectId ?? NO_PROJECT;
  }
}
