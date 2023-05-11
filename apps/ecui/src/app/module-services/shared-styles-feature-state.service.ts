import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedStylesFeatureStateService extends StateService {
  isIndustrySelectionEnabled$: Observable<boolean>;
  estimateId$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade, private estimatesFacade: EstimatesFacade) {
    super();
    this.isIndustrySelectionEnabled$ = this.licenseFacade.featureDevDiffLevelsStyles$;
    this.estimateId$ = this.estimatesFacade.selectedEstimateId$;
  }
}
