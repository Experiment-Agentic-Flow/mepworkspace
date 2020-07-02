
import { Injectable } from "@angular/core";
import { LicenseFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/content-data';

@Injectable({ providedIn: 'root' })
export class ContentDataStateService extends StateService {

  isUkLicense$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  isCHLicense$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.isUkLicense$ = licenseFacade.isUkLicenseFlag$;
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.isCHLicense$ = licenseFacade.isCHLicenseFlag$;
  }

}
