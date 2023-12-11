import { Component } from '@angular/core';
import { HcuiEstimateViewModel } from '@hcworkspace/hcui/estimates/model';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AllEstimateGridConfig } from './configuration/all-estimate-grid-config';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';

@Component({
  selector: 'mep-hcui-all-estimate-grid',
  templateUrl: './all-estimate-grid.component.html',
  styleUrls: ['./all-estimate-grid.component.scss'],
})
export class HcuiAllEstimateGridComponent {
  gridOptions: MEPGridOptions;
  allEstimates: HcuiEstimateViewModel[] = [];
  hideCreateEstimateButton = false;

  constructor(private gridConfig: AllEstimateGridConfig) {
    this.gridOptions = this.gridConfig.options;
  }
}
