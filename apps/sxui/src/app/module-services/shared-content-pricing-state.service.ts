import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedContentPricingStateService extends StateService {
  startingBreadcrumb$: Observable<Breadcrumb[]>;
  sessionToken$: Observable<SessionToken>;
  featureDevBreadcrumbs$: Observable<boolean>;

  pricingRoute = '/pricing';
  priceResultsRoute = '/pricing/pricing-results';
  menuType = 'Home';

  constructor(mepAuthenticateFacade: MepAuthenticateFacade, private licenseFacade: LicenseFacade) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    //startingBreadcrumb will be required change in the upcoming stories
    this.startingBreadcrumb$ = of([
      {
        name: 'Bom',
        path: '/bom',
      },
    ]);
    this.sessionToken$ = mepAuthenticateFacade.sessionToken$;
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );
  }
}
