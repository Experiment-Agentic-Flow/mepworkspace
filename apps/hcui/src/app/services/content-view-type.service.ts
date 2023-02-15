import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentViewTypeService {
  viewType$: Observable<ContentViewType>;

  constructor(licenseFacade: LicenseFacade, estimatesFacade: EstimatesFacade) {
    this.viewType$ = combineLatest([
      licenseFacade.isUkLicenseFlag$,
      licenseFacade.isCHLicenseFlag$,
      estimatesFacade.selectedEstimateIndustry$,
    ]).pipe(
      map(([isUkLicense, isCHLicense, estimateIndustry]) => {
        if (isUkLicense) {
          return ContentViewType.UK;
        } else if (isCHLicense) {
          return ContentViewType.Swiss;
        } else {
          if (estimateIndustry === DiscriminatorIndustry.Electrical) {
            return ContentViewType.NAElectrical;
          } else {
            return ContentViewType.NAMechanical;
          }
        }
      })
    );
  }
}
