import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsStateService extends StateService {
  featureFlagsLoaded$: Observable<boolean>;
  selectedCustomer$: Observable<Customer>;
  license$: Observable<TrimbleLicense>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  featureProjects$: Observable<boolean>;

  constructor(
    private customerFacade: CustomerFacade,
  ) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
  }
}
