import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { StateService as AppSettingsStateService } from '@hcworkspace/shared/application-settings/data-access';
import { Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { LuckinsSetupService } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends AppSettingsStateService {
  customerName$: Observable<string>;
  applicationId$: Observable<string>;

  constructor(private customerFacade: CustomerFacade, private luckinsSetupService: LuckinsSetupService) {
    super();
    this.customerName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer.accountName));
    this.applicationId$ = of(environment.applicationId);
  }

  createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string> {
    return this.luckinsSetupService.createCustomer(name, region);
  }
}
