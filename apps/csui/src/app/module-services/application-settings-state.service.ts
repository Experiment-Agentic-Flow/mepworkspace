import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsStateService extends StateService {
  readonly hvacIndustryEnabled$: Observable<boolean>;
  readonly selectedCustomer$: Observable<Customer>;
  readonly isIndustrySelectionEnabled?: boolean;
  readonly preSelectedIndustries?: DiscriminatorIndustry[];

  constructor(private readonly customerFacade: CustomerFacade) {
    super();

    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.hvacIndustryEnabled$ = of(true);
    //this.isIndustrySelectionEnabled = false;
    this.preSelectedIndustries = [ DiscriminatorIndustry.HVAC ];

    console.log('ApplicationSettingsStateService', 'constructor', 'this.preselectedIndustries', this.preSelectedIndustries);
    console.log('ApplicationSettingsStateService', 'constructor', 'this.isIndustrySelectionEnabled', this.isIndustrySelectionEnabled);
  }
}
