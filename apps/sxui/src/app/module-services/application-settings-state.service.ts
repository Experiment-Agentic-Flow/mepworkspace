import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsStateService extends StateService {
  selectedCustomer$: Observable<Customer>;
  featureFlagsLoaded$: Observable<boolean>;
  license$: Observable<TrimbleLicense>;

  customerId$: Observable<string>;
  productSku$: Observable<string>;
  appUserRoutePath$: Observable<string>;
  improveIndustrySelectionEnabled$: Observable<boolean>;

  constructor(private customerFacade: CustomerFacade) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
  }
}
