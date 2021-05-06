
import { Injectable } from "@angular/core";
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/content-data';
import { EstimatesFacade, Estimate } from "@hcworkspace/hcui/estimates/data-access";

@Injectable({ providedIn: 'root' })
export class ContentDataStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private estimateFacade: EstimatesFacade) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
    this.selectedEstimate$ = estimateFacade.selectedEstimate$;
  }
}
