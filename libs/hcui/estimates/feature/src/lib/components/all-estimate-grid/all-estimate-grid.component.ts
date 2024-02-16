import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import cloneDeep from 'lodash/cloneDeep';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, take, withLatestFrom } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';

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

  constructor(
    private gridConfig: AllEstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private stateService: StateService,
    private route: ActivatedRoute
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

    this.estimatesFacade.loadedEstimate$
      .pipe(
        filter((loadedEstimate) => !!loadedEstimate),
        takeUntilDestroyed(this.destroy)
      )
      .subscribe((loadedEstimate: Estimate) => {
        this.setManageEstimateFormFields(loadedEstimate);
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
    this.estimatesFacade.loadEstimate(estimate.id);
  }

  onClosePopup() {
    this.isManageEstimatePopUpVisible = false;
    this.isNewEstimate = false;
    this.estimatesFacade.unloadEstimate();
  }

  private setManageEstimateFormFields(loadedEstimate: Estimate) {
    const selectedEstimate = cloneDeep(loadedEstimate);
    this.estimateViewModel = selectedEstimate;
    this.projectId = selectedEstimate.projectId ?? NO_PROJECT;
  }
}
