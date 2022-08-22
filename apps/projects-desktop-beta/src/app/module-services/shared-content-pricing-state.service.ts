import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/content/distributor/pricing/feature';

@Injectable({ providedIn: 'root' })
export class SharedContentPricingStateService extends StateService {
  startingBreadcrumb$: Observable<Breadcrumb[]>;
  sessionToken$: Observable<SessionToken>;

  pricingRoute = '/pricing';
  priceResultsRoute = '/pricing/pricing-results';
  menuType = 'Home';

  constructor(mepAuthenticateFacade: MepAuthenticateFacade) {
    super();
    //startingBreadcrumb will be required change in the upcoming stories
    this.startingBreadcrumb$ = of([
      {
        name: 'Bom',
        path: '/bom',
      },
    ]);
    this.sessionToken$ = mepAuthenticateFacade.sessionToken$;
  }
}
