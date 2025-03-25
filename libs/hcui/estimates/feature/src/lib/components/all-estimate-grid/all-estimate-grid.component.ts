import { Component, DestroyRef, Inject, OnDestroy, OnInit, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { Estimate, EstimateInfo, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { combineLatest, filter, timer, withLatestFrom } from 'rxjs';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { TranslocoService } from '@ngneat/transloco';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Guid } from 'guid-typescript';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

@Component({
  selector: 'mep-hcui-all-estimate-grid',
  templateUrl: './all-estimate-grid.component.html',
  styleUrls: ['./all-estimate-grid.component.scss'],
  standalone: false,
})
export class HcuiAllEstimateGridComponent implements OnInit, OnDestroy {
  private readonly destroy: DestroyRef = inject(DestroyRef);
  private readonly translocoService = inject(TranslocoService);
  private readonly router = inject(Router);
  private readonly authenticateApi = inject(AuthenticateApi);

  gridOptions: MEPGridOptions;
  allEstimates: EstimateInfo[] = [];
  hideCreateEstimateButton = false;
  hideCopyEstimateTakeoffButton = false;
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
  isBusy = false;

  isInvalidMcaaSnackbarVisible = computed(() => {
    const invalid = this.estimatesFacade.isInvalidMcaaToken();
    if (invalid) {
      //'isOnCopyEstimateTakeoff' prevents automatic navigation to selected estimate after 'copyEstimateTakeoff' action started.
      //Allow user to change page on invalid MCAA but delay flag change so it won't interfere with automatic navigation.
      timer(1000).subscribe(() => {
        this.estimatesFacade.setIsOnCopyEstimateTakeoff(false);
      });
    }
    return invalid;
  });

  constructor(
    private gridConfig: AllEstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private route: ActivatedRoute,
    private projectsApi: ProjectsApi,
    private applicationSettingsApi: ApplicationSettingsApi,
    @Inject(ENVIRONMENT_TYPE) private environmentType: string
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.sorting.mode = 'multiple';

    this.gridOptions.stateStoring.storageKey = `all-estimates-user-state-${this.authenticateApi.userId()}`;

    this.invalidMcaaSnackbarConfig = {
      id: 'copyEstimateTakeoffInvalidMcaa',
      icon: 'ticons ticons-solid_alert',
      content: this.translocoService.translate('mepEstimates.copyEstimateWithMcaa.invalidMcaaToken'),
      type: 'snack-warning',
      okBtnText: this.translocoService.translate('mepEstimates.copyEstimateWithMcaa.addMcaaTokenBtn'),
      showCloseBtn: true,
    };

    this.estimatesFacade.copyEstimateTakeoffStatus$.pipe(takeUntilDestroyed()).subscribe((status) => {
      this.isBusy = false;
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

  onCopyEstimateWithTakeoff(estimate: Estimate) {
    this.isBusy = true;
    // TODO needs refactoring so a call for getting estimate is done if certain criteria is met
    this.estimatesFacade.selectEstimate(estimate.id);
    
    this.estimatesFacade.setEstimateToCreateForCopy({
      transactionId: Guid.create().toString(),
      estimateViewModel: {
        id: estimate.id,
        name: estimate.name,
        industry: estimate.industry,
        region: this.applicationSettingsApi.applicationSettings().region,
      } as Estimate,
      projectInfo: { projectName: estimate.projectName, projectId: estimate.projectId },
      generateNewProject: false,
      customerForest: `MepWbsCustomerForest_${this.applicationSettingsApi.applicationSettings().tenant}_${this.environmentType}`,
      withTakeoff: true,
    });
    
    this.estimatesFacade.setIsOnCopyEstimateTakeoff(true);
  }

  onSnackbarAddMcaaTokenClicked() {
    this.estimatesFacade.setIsInvalidMcaaToken(false);
    this.estimatesFacade.setIsOnCopyEstimateTakeoff(false);
    this.router.navigate(['/mcaaauthentication']);
  }

  onInvalidMcaaSnackbarCloseClicked() {
    this.estimatesFacade.setIsInvalidMcaaToken(false);
    this.estimatesFacade.setIsOnCopyEstimateTakeoff(false);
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
