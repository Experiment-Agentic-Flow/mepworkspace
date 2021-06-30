import { StateService } from '@hcworkspace/shared/contacts/feature';

import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class SharedContactsStateService extends StateService {
  featureNewApplicationNavigation$: Observable<boolean>

  constructor(
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
  }
}
