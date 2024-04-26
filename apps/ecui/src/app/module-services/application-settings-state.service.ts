import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsStateService extends StateService {
  customer$: Observable<Customer>;
  hvacIndustryEnabled$: Observable<boolean>;

  constructor(private customerFacade: CustomerFacade, private licenseFacade: LicenseFacade) {
    super();
    this.customer$ = this.customerFacade.customer$;
    this.hvacIndustryEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  }
}
