import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { StateService as AppSettingsStateService } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends AppSettingsStateService {
  customerName$: Observable<string>;
  hvacIndustryEnabled$: Observable<boolean>;

  constructor(private customerFacade: CustomerFacade, private featureFlagsApi: FeatureFlagsApi) {
    super();
    this.customerName$ = this.customerFacade.customer$.pipe(map((customer) => customer.accountName));
    this.hvacIndustryEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  }
}
