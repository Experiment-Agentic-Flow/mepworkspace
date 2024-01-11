import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { StateService as AppSettingsStateService } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends AppSettingsStateService {
  customerName$: Observable<string>;
  applicationId$: Observable<string>;
  hvacIndustryEnabled$: Observable<boolean>;

  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.customerName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));
    this.applicationId$ = of(environment.applicationId);
    this.hvacIndustryEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  }
}
