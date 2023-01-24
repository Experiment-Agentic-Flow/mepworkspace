import { Injectable } from '@angular/core';
import { ContentProviderItemLibraryFeatureStateService } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

//@Injectable({ providedIn: 'root' })
//!MW!
@Injectable()
export class ContentProviderItemLibraryStateService extends ContentProviderItemLibraryFeatureStateService {
  currentIndustry$: Observable<string>;
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(licenseFacade: LicenseFacade, estimateFacade: EstimatesFacade) {
    super();
    this.currentIndustry$ = estimateFacade.selectedEstimate$.pipe(map((estimate) => estimate?.industry));
    this.featureFlagData$ = licenseFacade.featureFlagData$;
  }
}
