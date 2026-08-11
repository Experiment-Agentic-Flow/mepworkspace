import { Component, DestroyRef, OnDestroy, OnInit, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { cloneDeep } from 'lodash';
import { combineLatest, filter, timer, withLatestFrom } from 'rxjs';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';

@Component({
  selector: 'mep-hcui-all-estimate-grid',
  templateUrl: './all-estimate-grid.component.html',
  styleUrls: ['./all-estimate-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HcuiAllEstimateGridComponent implements OnInit, OnDestroy {
  private readonly destroy: DestroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly router = inject(Router);
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly estimateLastOpenedService = inject(EstimateLastOpenedService);

  gridOptions: MEPGridOptions;
  allEstimates: EstimateInfo[] = [];
  hideCreateEstimateButton = false;
  hideCopyEstimateWithTakeoffButton = false;
  hideEditEstimateButton = false;
  isDataLoaded: boolean = false;
  isManageEstimatePopUpVisible: boolean;
  estimateViewModel: HcuiEstimateViewModel;
  isNewEstimate: boolean;
  user: string;
  projectId: string;
  selectedEstimateId: string;
  isSelectedEstimateProjectDeleted = false;
  invalidMcaaSnackbarConfig = null;
  isBusy = computed(() => {
    return this.estimatesFacade.isSpinnerVisible();
  });

  isInvalidMcaaSnackbarVisible = computed(() => {
    const invalid = this.estimatesFacade.isInvalidMcaaToken();
    if (invalid) {
      //'isOnCopyEstimateWithTakeoff' prevents automatic navigation to selected estimate after 'copyEstimateWithTakeoff' action started.
      //Allow user to change page on invalid MCAA but delay flag change so it won't interfere with automatic navigation.
      timer(1000).subscribe(() => {
        this.estimatesFacade.setIsOnCopyEstimateWithTakeoff(false, this.duplicateEstimate?.name);
      });
    }
    return invalid;
  });

  isCopyEstimatePopUpVisible = false;
  duplicateEstimate: EstimateInfo;

  constructor(
    private gridConfig: AllEstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private route: ActivatedRoute,
    private projectsApi: ProjectsApi
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';

    this.gridOptions.stateStoring.storageKey = `all-estimates-user-state-${this.authenticateApi.userId()}`;

    this.invalidMcaaSnackbarConfig = {
      id: 'copyEstimateWithTakeoffInvalidMcaa',
      icon: 'ticons ticons-solid_alert',
      content: this.translocoService.translate('mepEstimates.copyEstimateWithMcaa.invalidMcaaToken'),
      type: 'snack-warning',
      okBtnText: this.translocoService.translate('mepEstimates.copyEstimateWithMcaa.addMcaaTokenBtn'),
      showCloseBtn: true,
    };

    this.estimatesFacade.isValidMCAATokenSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isCopyEstimatePopUpVisible = true;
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
        // Enrich the estimates with their last opened dates
        this.allEstimates = this.estimateLastOpenedService.enrichEstimatesWithLastOpenedDates(allEstimates);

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
    this.estimatesFacade.loadAndSelectEstimate(estimate.id);
    this.estimatesFacade.setIsOnManageEstimate(true);
  }

  onClosePopup() {
    this.isManageEstimatePopUpVisible = false;
    this.isNewEstimate = false;
    this.estimatesFacade.clearSelectedEstimate();
    this.estimatesFacade.setIsOnManageEstimate(false);
  }

  onRowDblClick(estimate: HcuiEstimateViewModel) {
    this.estimatesFacade.loadAndSelectEstimate(estimate.id);
    this.estimateLastOpenedService.updateEstimateLastOpened(estimate.id);
  }

  onCloseCopyEstimatePopup() {
    this.isCopyEstimatePopUpVisible = false;
    this.resetIsOnCopyEstimateTakeoff();
  }

  onCopyEstimateWithTakeoff(estimate: EstimateInfo) {
    this.estimatesFacade.loadAndSelectEstimate(estimate.id);
    this.estimatesFacade.validateMCAAToken();
    this.duplicateEstimate = cloneDeep(estimate);
  }

  onSnackbarAddMcaaTokenClicked() {
    this.resetIsOnCopyEstimateTakeoff();
    this.router.navigate(['/mcaaauthentication']);
  }

  onInvalidMcaaSnackbarCloseClicked() {
    this.resetIsOnCopyEstimateTakeoff();
  }

  private resetIsOnCopyEstimateTakeoff() {
    this.estimatesFacade.setIsOnCopyEstimateWithTakeoff(false, this.duplicateEstimate?.name);
    this.estimatesFacade.clearSelectedEstimate();
    this.estimatesFacade.setIsInvalidMcaaToken(false);
  }

  private setEstimateViewModelAndProjectIdFromSelectedEstimate(estimate: HcuiEstimate) {
    const selectedEstimate = cloneDeep(estimate);
    this.estimateViewModel = selectedEstimate;
    this.projectId = selectedEstimate.projectId ?? NO_PROJECT;
  }

  ngOnDestroy(): void {
    this.estimatesFacade.setIsInvalidMcaaToken(false);
  }
}
