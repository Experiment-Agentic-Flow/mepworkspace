import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';

import { Site, SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { StateService } from '@hcworkspace/hcui/purchase-orders/feature';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class PurchaseOrdersFeatureStateService extends StateService {
  isFeatureSites$: Observable<boolean>;
  sites$: Observable<Site[]>;

  constructor(private sitesFacade: SitesFacade, private licenseFacade: LicenseFacade) {
    super();
    this.sites$ = sitesFacade.sites$;
    this.isFeatureSites$ = licenseFacade.featureSites$;
  }
}
