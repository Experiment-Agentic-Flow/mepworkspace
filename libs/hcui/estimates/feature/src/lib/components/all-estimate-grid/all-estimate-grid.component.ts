import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { Estimate, EstimateInfo, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { filter, timer, withLatestFrom } from 'rxjs';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoService } from '@ngneat/transloco';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { FeatureFlags } from '../../../../../hcui-estimate-flags';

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
    private route: ActivatedRoute,
    private projectsApi: ProjectsApi,
    private translocoService: TranslocoService,
    private authenticateApi: AuthenticateApi,
    private featureFlagsApi: FeatureFlagsApi,
    private mcaaApi: HcuiMcaaApi,
    private router: Router
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';

    this.gridOptions.stateStoring.storageKey = `all-estimates-user-state-${this.authenticateApi.userId()}`;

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

    this.estimatesFacade.selectedEstimate$
      .pipe(
        filter((selectedEstimate) => !!selectedEstimate),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe((selectedEstimate) => {
        if (this.estimatesFacade.isOnManageEstimate()) {
          this.setEstimateViewModelAndProjectIdFromSelectedEstimate(selectedEstimate);
          this.isManageEstimatePopUpVisible = true;
        }
        if (this.estimatesFacade.isOnCopyEstimateTakeoff()) {
          if (selectedEstimate.laborUnits === LaborUnits.MCAALabor && !this.isValidMcaaToken()) {
            this.isInvalidMcaaSnackbarVisible = true;
            // We don't want to navigate to estimate page if CopyEstimateTakeoff action started.
            // Delayed action because isOnCopyEstimateTakeoff is used to prevent automatic navigation
            // when selectedEstimate is loaded in state.
            return timer(1000).subscribe(() => {
              this.estimatesFacade.setIsOnCopyEstimateTakeoff(false);
            });
          }
          else {
            this.estimatesFacade.startCopyEstimateTakeoff();
          }
        }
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
    this.estimatesFacade.setIsOnCopyEstimateTakeoff(true);
    this.estimatesFacade.selectEstimate(estimate.id);
  }

  onSnackbarAddMcaaTokenClicked() {
    this.isInvalidMcaaSnackbarVisible = false;
    this.estimatesFacade.setIsOnCopyEstimateTakeoff(false);
    this.router.navigate(['/mcaaauthentication']);
  }

  onInvalidMcaaSnackbarCloseClicked() {
    this.isInvalidMcaaSnackbarVisible = false;
    this.estimatesFacade.setIsOnCopyEstimateTakeoff(false);
  }

  private setEstimateViewModelAndProjectIdFromSelectedEstimate(estimate: HcuiEstimate) {
    const selectedEstimate = cloneDeep(estimate);
    this.estimateViewModel = selectedEstimate;
    this.projectId = selectedEstimate.projectId ?? NO_PROJECT;
  }

  private isValidMcaaToken() {
    return !this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_UKLicense)() && this.mcaaApi.mcaaAuthDetails().mcaaTokenExpired === false;
  }
}
