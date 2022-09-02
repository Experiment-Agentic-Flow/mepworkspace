import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsStateService extends StateService {
  selectedCustomer$: Observable<Customer>;
  featureFlagsLoaded$: Observable<boolean>;
  license$: Observable<TrimbleLicense>;

  constructor(
    private customerFacade: CustomerFacade,
  ) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
  }
}
