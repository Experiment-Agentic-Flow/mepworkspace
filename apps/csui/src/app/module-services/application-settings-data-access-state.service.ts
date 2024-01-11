import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends StateService {
  readonly hvacIndustryEnabled$: Observable<boolean>;
  readonly customerName$: Observable<string>;

  constructor(private readonly customerFacade: CustomerFacade) {
    super();
    this.customerName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer.accountName));
    this.hvacIndustryEnabled$ = of(true);
  }
}
