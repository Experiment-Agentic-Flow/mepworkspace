import { Injectable } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsDataAccessStateService extends StateService {
  improveIndustrySelectionEnabled$: Observable<boolean>;
  hvacIndustryEnabled$: Observable<boolean>;
  customerName$: Observable<string>;
  applicationId$: Observable<string>;

  constructor(private customerFacade: CustomerFacade, private licenseFacade: LicenseFacade) {
    super();
    this.customerName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer.accountName));
    this.applicationId$ = of(environment.applicationId);
    this.improveIndustrySelectionEnabled$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_ImproveIndustrySelection)
    );
    this.hvacIndustryEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
  }

  createLuckinsCustomer(name: string, region): Observable<string> {
    return EMPTY;
  }
}
