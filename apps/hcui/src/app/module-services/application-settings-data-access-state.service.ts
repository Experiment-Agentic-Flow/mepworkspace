import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { StateService as AppSettingsStateService } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends AppSettingsStateService {
  customerName$: Observable<string>;
  applicationId$: Observable<string>;
  hvacIndustryEnabled$: Observable<boolean>;

  constructor(
    private customerFacade: CustomerFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    super();
    this.customerName$ = this.customerFacade.customer$.pipe(map((customer) => customer?.accountName));
    this.applicationId$ = of(environment.applicationId);
    this.hvacIndustryEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  }
}
