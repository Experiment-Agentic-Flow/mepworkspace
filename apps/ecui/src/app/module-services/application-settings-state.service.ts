import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsStateService extends StateService {
  improveIndustrySelectionEnabled$: Observable<boolean>;
  selectedCustomer$: Observable<Customer>;
  improveIndustrySelectionEnabled$: Observable<boolean>;

  constructor(private customerFacade: CustomerFacade) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
  }
}
