import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsStateService extends StateService {
  customer$: Observable<Customer>;

  constructor(private customerFacade: CustomerFacade, private featureFlagsFacade: FeatureFlagsFacade) {
    super();
    this.customer$ = this.customerFacade.customer$;
  }
}
