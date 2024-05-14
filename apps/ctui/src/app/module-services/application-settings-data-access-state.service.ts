import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { StateService } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends StateService {
  hvacIndustryEnabled$: Observable<boolean>;
  customerName$: Observable<string>;
  applicationId$: Observable<string>;

  constructor(private customerFacade: CustomerFacade, private featureFlagsFacade: FeatureFlagsFacade) {
    super();
    this.customerName$ = this.customerFacade.customer$.pipe(map((customer) => customer.accountName));
    this.applicationId$ = of(environment.applicationId);
    this.hvacIndustryEnabled$ = this.featureFlagsFacade.featureFlagData$.pipe(map((data) => data.TruEst_HVAC ?? false));
  }
}
