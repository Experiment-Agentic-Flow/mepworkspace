import { Injectable } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends StateService {
  improveIndustrySelectionEnabled$: Observable<boolean>;
  customerName$: Observable<string>;
  applicationId$: Observable<string>;

  constructor(private customerFacade: CustomerFacade) {
    super();
    this.customerName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer.accountName));
    this.applicationId$ = of(environment.applicationId);
  }

  createLuckinsCustomer(name: string, region): Observable<string> {
    return EMPTY;
  }
}
