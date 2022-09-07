import { Injectable } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/data-access';
import { RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends StateService {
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
