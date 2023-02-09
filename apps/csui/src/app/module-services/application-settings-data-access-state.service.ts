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
  readonly improveIndustrySelectionEnabled$: Observable<boolean>;
  readonly hvacIndustryEnabled$: Observable<boolean>;
  readonly customerName$: Observable<string>;
  readonly applicationId$: Observable<string>;

  constructor(private readonly customerFacade: CustomerFacade) {
    super();
    this.customerName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer.accountName));
    this.applicationId$ = of(environment.applicationId);
    this.improveIndustrySelectionEnabled$ = of(true); // TODO hardcoded - do we need this?
    this.hvacIndustryEnabled$ = of(true); // TODO hardcoded - do we need this?
  }

  createLuckinsCustomer(name: string, region): Observable<string> {
    // TODO - do we need this?
    return EMPTY;
  }
}
