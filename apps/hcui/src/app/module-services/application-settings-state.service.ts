import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService as AppSettingsStateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer } from '@hcworkspace/shared/mep-license-v3/model';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsApiService extends AppSettingsStateService {
  selectedCustomer$: Observable<Customer>;

  constructor(private customerFacade: CustomerFacade) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$ as Observable<Customer>;
  }
}
