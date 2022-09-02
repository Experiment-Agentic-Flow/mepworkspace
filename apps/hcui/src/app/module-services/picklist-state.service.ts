import { Inject, Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/legacy/picklist/data-access';

@Injectable({ providedIn: 'root' })
export class PickListStateService extends StateService {
  isUkLicenseFlag$: Observable<boolean>;
  isCHLicenseFlag$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();
    this.isUkLicenseFlag$ = licenseFacade.isUkLicenseFlag$;
    this.isCHLicenseFlag$ = licenseFacade.isCHLicenseFlag$;
  }
}
