import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsStateService extends StateService {
  selectedCustomer$: Observable<Customer>;
  improveIndustrySelectionEnabled$: Observable<boolean>;
  
  constructor(private customerFacade: CustomerFacade) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
  }
}
