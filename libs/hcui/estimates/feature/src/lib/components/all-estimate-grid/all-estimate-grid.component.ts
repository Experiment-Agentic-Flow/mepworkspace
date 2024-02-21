import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { filter, take, withLatestFrom } from 'rxjs';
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
  isCreateEstimatePopUpVisible: boolean;
  estimateViewModel: HcuiEstimateViewModel;
  isNewEstimate: boolean;
  user: string;
  selectedEstimateId: string;

  constructor(
    private gridConfig: AllEstimateGridConfig,
    private estimatesFacade: HcuiEstimatesFacade,
    private stateService: StateService,
    private route: ActivatedRoute,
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

    this.estimatesFacade.selectedEstimateLoaded$.pipe(
      filter((selectedEstimateLoaded) => {
        return selectedEstimateLoaded === true && !!this.selectedEstimateId
      }),
      takeUntilDestroyed(this.destroy)
    ).subscribe(() => {
      this.estimatesFacade.selectEstimate(this.selectedEstimateId);
    })

    this.user = this.route.snapshot.data['user'];
  }

  onCreateEstimate() {
    this.isNewEstimate = true;
    this.estimateViewModel = new HcuiEstimateViewModel(this.user);
    this.isCreateEstimatePopUpVisible = true;
  }

  onClosePopup() {
    this.isCreateEstimatePopUpVisible = false;
  }

  onRowDblClick(estimate: HcuiEstimateViewModel) {
    this.selectedEstimateId = estimate.id;
    this.estimatesFacade.loadAllEstimateData(estimate.id);
  }
}
