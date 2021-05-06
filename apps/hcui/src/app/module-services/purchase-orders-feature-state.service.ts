import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';

import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { ContactsFacade } from '@hcworkspace/shared/contacts/data-access';
import { Site, Contact } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/purchase-orders/feature';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class PurchaseOrdersFeatureStateService extends StateService {
  isfeatureContractManagement$: Observable<boolean>;
  sites$: Observable<Site[]>;
  contacts$: Observable<Contact[]>;

  constructor(
    private sitesFacade: SitesFacade,
    private contactsFacade: ContactsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.contacts$ = contactsFacade.contacts$;

    this.sites$ = sitesFacade.sites$;
    this.isfeatureContractManagement$ = licenseFacade.featureContractManagement$;
  }
}
