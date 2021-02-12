
import { Injectable } from "@angular/core";
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { Observable } from 'rxjs';
import { EstimatesFacade, Estimate } from "@hcworkspace/hcui/estimates/data-access";
import { StateService } from '@hcworkspace/hcui/content-providers/feature'

@Injectable({ providedIn: 'root' })
export class ContentProvidersStateService extends StateService {
  selectedEstimates$: Observable<Estimate>;
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade, estimateFacade: EstimatesFacade) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.selectedEstimates$ = estimateFacade.selectedEstimates$;
  }
}
