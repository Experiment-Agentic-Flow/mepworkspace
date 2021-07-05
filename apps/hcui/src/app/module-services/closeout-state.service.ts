import { CloseoutStateService } from '@hcworkspace/hcui/closeout/feature';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HideSystemsService } from '../services/hide-systems.service';
import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimateExportFacade } from '@hcworkspace/hcui/estimate-export/data-access';
import { Estimate, EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Injectable({ providedIn: 'root' })
export class CloseoutStateApiService extends CloseoutStateService {
  allEstimates$: Observable<Estimate[]>;
  currency$: Observable<string>;
  featureFlagData$: Observable<FeatureToggleData>;
  featureNewApplicationNavigation$: Observable<boolean>;
  featureWbs$: Observable<boolean>;
  hideSystems$: Observable<boolean>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateId$: Observable<string>;

  constructor(
    private estimateExportFacade: EstimateExportFacade,
    private estimateFacade: EstimatesFacade,
    private hideSystemsService: HideSystemsService,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.allEstimates$ = this.estimateFacade.allEstimates$;
    this.currency$ = this.estimateFacade.currency$;
    this.featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
    this.featureWbs$ = this.licenseFacade.featureWBS$;
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.selectedEstimate$ = this.estimateFacade.selectedEstimate$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
  }

  exportEstimate(selectedEstimate: Estimate) {
    this.estimateExportFacade.exportEstimate(selectedEstimate);
  }
}
