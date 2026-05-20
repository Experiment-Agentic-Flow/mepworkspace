import { inject, Injectable, Signal } from '@angular/core';
import { EstimateToCreate, HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { HcuiMcaaApi } from '@hcworkspace/hcui/mcaa/api';
import { EstimateDataService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';
import { FeatureFlags } from '../estimates-flags';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
@Injectable({
  providedIn: 'root',
})
export class HcuiEstimateDataService extends EstimateDataService {
  private mcaaApi = inject(HcuiMcaaApi);
  protected readonly featureFlagsApi = inject(FeatureFlagsApi);
  readonly bidBreakdownEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_BidBreakdown);

  isValidMcaaToken(estimate: Estimate): boolean {
    return estimate.laborUnits === LaborUnits.MCAALabor
      ? !this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_UKLicense)() &&
          this.mcaaApi.mcaaAuthDetails().mcaaTokenExpired === false
      : true;
  }

  copyEstimateWithTakeoff(estimateToCreate: EstimateToCreate): Observable<void> {
    const estimate = estimateToCreate.estimateViewModel;
    const customerForestId = estimateToCreate.customerForest;

    const request = {
      transactionId: estimateToCreate.transactionId,
      isNewProject: estimateToCreate.generateNewProject,
      correlationId: Guid.create().toString(),
      templateEstimateId: estimate.id,
      newEstimate: {
        name: estimate.name,
        region: estimate.region,
        industry: estimate.industry,
        estimatorName: estimate.estimatorName,
      } as HcuiEstimate,
      workBreakdownTreeList: estimate.workBreakdownTreeList,
      physicalDrawings: estimate.physicalDrawings,
      customerForestId: customerForestId,
      options: {
        withTakeoffs: true,
        duplicateOptions: estimateToCreate.duplicateOptions,
        bidBreakdownsFeatureFlag: this.bidBreakdownEnabled(),
      },
    };

    return this.httpClient.post<void>(`${this.estimateDataURI}/estimateorchestrator/copy`, request);
  }
}
