import { Injectable } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { StateService } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Region, RegionLanguage } from '@hcworkspace/shared/application-settings/model';
import { environment } from '../../environments/environment';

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

  createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string> {
    return EMPTY;
  }
}
