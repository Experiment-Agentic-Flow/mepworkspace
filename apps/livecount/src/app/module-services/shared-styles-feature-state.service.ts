import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedStylesFeatureStateService extends StateService {
  isIndustrySelectionEnabled$: Observable<boolean>;
  estimateId$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade, private estimatesFacade: EstimatesFacade) {
    super();
    this.isIndustrySelectionEnabled$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_DEV_DiffLevelsStyles)
    );
    this.estimateId$ = this.estimatesFacade.selectedEstimateId$;
  }
}
