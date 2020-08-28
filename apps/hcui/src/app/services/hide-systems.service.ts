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
      this.licenseFacade.featureHideSystems$,
      this.estimatesFacade.selectedEstimateRegion$,
      this.estimatesFacade.selectedEstimateIndustry$
    ]).pipe(
      map(([hideSystems, region, industry]) => {
        if (hideSystems) {
          if (region === 'UK' || region === 'CH') {
            //tap the estimateID and change estimates !!!
            //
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
