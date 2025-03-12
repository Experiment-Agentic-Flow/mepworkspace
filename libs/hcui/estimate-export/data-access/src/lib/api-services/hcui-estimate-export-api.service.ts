import { Injectable } from '@angular/core';
import { HcuiEstimateExportApi } from '@hcworkspace/hcui/estimate-export/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateExportFacade } from '../+state/estimate-export.facade';

@Injectable({
  providedIn: 'root',
})
export class HcuiEstimateExportApiService implements HcuiEstimateExportApi {
  constructor(private estimateExportFacade: EstimateExportFacade) {
  }

  exportEstimate(selectedEstimate: Estimate) {
    this.estimateExportFacade.exportEstimate(selectedEstimate);
  }
}
