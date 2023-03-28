import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/hvac/specifications/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFeatureStateService extends StateService {
  customer$: Observable<Customer>;
  applicationSettings$: Observable<ApplicationSettings>;
  readonly applicationId$: Observable<string>;
  applicationName: string;
  featureShowSiteUnderConstruction$: Observable<boolean>;

  
  constructor(
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();

    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$; // TODO Might be needed for the region (for showing the currency)
  }
}
