import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/sites/feature';

@Injectable({ providedIn: 'root' })
export class SitesStateService extends StateService {
  featureNewApplicationNavigation$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();
    this.featureNewApplicationNavigation$ = licenseFacade.featureNewApplicationNavigation$;
  }
}