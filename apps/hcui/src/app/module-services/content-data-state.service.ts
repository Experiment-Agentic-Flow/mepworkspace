import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/hcui/legacy/content-data';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ContentDataStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;
  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private estimateFacade: EstimatesFacade) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isCHLicense$ = this.licenseFacade.isCHLicenseFlag$;
    this.selectedEstimate$ = this.estimateFacade.selectedEstimate$;
  }
}
