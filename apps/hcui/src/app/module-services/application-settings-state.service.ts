import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService as AppSettingsStateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsApiService extends AppSettingsStateService {
  customer$: Observable<Customer>;
  hvacIndustryEnabled$: Observable<boolean>;

  constructor(private customerFacade: CustomerFacade, private featureFlagsApi: FeatureFlagsApi) {
    super();
    this.customer$ = this.customerFacade.customer$ as Observable<Customer>;
    this.hvacIndustryEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  }
}
