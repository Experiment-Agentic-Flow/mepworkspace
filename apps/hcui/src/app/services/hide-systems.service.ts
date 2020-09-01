import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Injectable({
  providedIn: 'root'
})
export class HideSystemsService {
  constructor(private licenseFacade: LicenseFacade, private estimatesFacade: EstimatesFacade) {}

  checkHideSystems(): Observable<boolean> {
    return combineLatest([
      this.licenseFacade.featureFlagData$,
      this.estimatesFacade.selectedEstimateRegion$,
      this.estimatesFacade.selectedEstimateIndustry$
    ]).pipe(
      map(([featureData, region, industry]) => {
        if (featureData.TruEst_Hide_Systems) {
          if (region === 'UK' || region === 'CH') {
            return true;
          } else if ((region === 'CA' || region === 'US') && industry === 'Electrical') {
            return true;
          }
        }
        return false;
      })
    );
  }
}
