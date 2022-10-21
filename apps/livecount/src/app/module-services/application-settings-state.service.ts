import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService as AppSettingsStateService } from '@hcworkspace/shared/application-settings/feature';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsApiService extends AppSettingsStateService {
  selectedCustomer$: Observable<Customer>;
  improveIndustrySelectionEnabled$: Observable<boolean>;
  hvacIndustryEnabled$: Observable<boolean>;

  constructor(private customerFacade: CustomerFacade, private licenseFacade: LicenseFacade) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.improveIndustrySelectionEnabled$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_ImproveIndustrySelection)
    );
    this.hvacIndustryEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  }
}
