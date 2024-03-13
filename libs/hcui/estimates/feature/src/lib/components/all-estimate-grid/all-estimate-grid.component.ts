import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import cloneDeep from 'lodash/cloneDeep';
import { filter, take, withLatestFrom } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { HcuiProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { StateService } from '../../application-services/state.service';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';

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
  hasProjectDeletedError = false;

  constructor(
    private gridConfig: AllEstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private stateService: StateService,
    private projectsFacade: HcuiProjectsFacade,
    private route: ActivatedRoute,
    private translocoService: TranslocoService,
    private mepDialog: MepDialogService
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
    this.projectsFacade.resetSelectedProject();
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

    this.estimatesFacade.managedEstimate$
      .pipe(
        filter((managedEstimate) => !!managedEstimate),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe((managedEstimate: HcuiEstimate) => {
        this.setManageEstimateFormFields(managedEstimate);
        this.isManageEstimatePopUpVisible = true;
      });
    this.estimatesFacade.selectedEstimateLoaded$
      .pipe(
        filter((selectedEstimateLoaded) => {
          return selectedEstimateLoaded === true && !!this.selectedEstimateId;
        }),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe(() => {
        this.estimatesFacade.selectEstimate(this.selectedEstimateId);
      });
    this.user = this.route.snapshot.data['user'];

    this.projectsFacade.hasProjectDeletedError$
      .pipe(
        filter((hasProjectDeletedError) => hasProjectDeletedError === true),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe((_) => {
        this.hasProjectDeletedError = true;
        this.showEstimateUnavailableDialog();
      });
  }

  onCreateEstimate() {
    this.isNewEstimate = true;
    this.estimateViewModel = new HcuiEstimateViewModel(this.user);
    this.isManageEstimatePopUpVisible = true;
  }

  onEditEstimate(estimate: HcuiEstimateViewModel) {
    this.estimatesFacade.manageEstimate(estimate.id);
  }

  onClosePopup() {
    this.isManageEstimatePopUpVisible = false;
    this.isNewEstimate = false;
    this.estimatesFacade.clearManagedEstimate();
  }

  private setManageEstimateFormFields(estimate: HcuiEstimate) {
    const selectedEstimate = cloneDeep(estimate);
    this.estimateViewModel = selectedEstimate;
    this.projectId = selectedEstimate.projectId ?? NO_PROJECT;
  }

  onRowDblClick(estimate: HcuiEstimateViewModel) {
    const isEstimateUnavailableReopened = this.selectedEstimateId === estimate.id && this.hasProjectDeletedError;
    if (isEstimateUnavailableReopened) {
      this.showEstimateUnavailableDialog();
    } else {
      this.selectedEstimateId = estimate.id;
      this.estimatesFacade.getEstimateData(estimate.id);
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
    this.mepDialog.customDialog(dialogOptions);
  }
}
