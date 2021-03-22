import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';

import { Site, SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { StateService } from '@hcworkspace/hcui/purchase-orders/feature';
import { LicenseFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { Contact, ContactsFacade } from '@hcworkspace/shared/contacts/data-access';

@Injectable({ providedIn: 'root' })
export class PurchaseOrdersFeatureStateService extends StateService {
  isFeatureSites$: Observable<boolean>;
  sites$: Observable<Site[]>;
  isFeaturContacts$: Observable<boolean>;
  contacts$: Observable<Contact[]>;  

  constructor(private sitesFacade: SitesFacade, private contactsFacade: ContactsFacade, private licenseFacade: LicenseFacade) {
    super();
    this.contacts$ = contactsFacade.contacts$;
    
    this.sites$ = sitesFacade.sites$;
    this.isFeatureSites$ = licenseFacade.featureSites$;    
          
  }
}
