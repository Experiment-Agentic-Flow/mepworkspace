import { Injectable } from "@angular/core";
import { StateService } from "@hcworkspace/takeoff";
import { Observable } from "rxjs";
import { LicenseFacade } from "@hcworkspace/persist";

@Injectable({ providedIn: 'root' })
export class TakeoffStateService extends StateService {

  isUkLicense$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.isUkLicense$ = this.licenseFacade.isUkLicenseFlag$;
  }
}
