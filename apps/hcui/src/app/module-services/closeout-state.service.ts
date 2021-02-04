import { CloseoutStateService } from '@hcworkspace/hcui/closeout/feature';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HideSystemsService } from '../services/hide-systems.service';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';

@Injectable({ providedIn: 'root' })
export class CloseoutStateApiService extends CloseoutStateService {
  hideSystems$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(
    private hideSystemsService: HideSystemsService,
    private licenseFacade: LicenseFacade,
    private estimateExportFacade: EstimateExportFacade
  ) {
    super();
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
  }

  exportEstimate(selectedEstimate: Estimate) {
    this.estimateExportFacade.exportEstimate(selectedEstimate);
  }
}
