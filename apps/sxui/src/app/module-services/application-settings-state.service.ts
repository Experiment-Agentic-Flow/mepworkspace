import { Injectable } from '@angular/core';
import { EMPTY, Observable } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Region } from '@hcworkspace/shared/application-settings/model';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsStateService extends StateService {
  selectedCustomer$: Observable<Customer>;
  featureFlagsLoaded$: Observable<boolean>;
  license$: Observable<TrimbleLicense>;

  customerName$: Observable<string>;
  customerId$: Observable<string>;
  productSku$: Observable<string>;
  appUserRoutePath$: Observable<string>;
  applicationId$: Observable<string>;
  improveIndustrySelectionEnabled$: Observable<boolean>;

  constructor(private customerFacade: CustomerFacade) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
  }

  createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string> {
    return EMPTY;
  }
}
