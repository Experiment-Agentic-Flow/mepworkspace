import { Injectable } from '@angular/core';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentViewTypeService {
  viewType$: Observable<ContentViewType>;

  constructor(
    featureFlagsApi: FeatureFlagsApi, 
    estimatesFacade: EstimatesFacade
  ) {
    this.viewType$ = combineLatest([featureFlagsApi.isUkLicenseFlag$, estimatesFacade.selectedEstimateIndustry$]).pipe(
      map(([isUkLicense, estimateIndustry]) => {
        if (isUkLicense) {
          return ContentViewType.UK;
        } else {
          if (estimateIndustry === Industry.Electrical) {
            return ContentViewType.NAElectrical;
          } else {
            return ContentViewType.NAMechanical;
          }
        }
      })
    );
  }
}
