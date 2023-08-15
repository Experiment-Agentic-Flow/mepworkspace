import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { map } from 'rxjs/operators';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

@Injectable({ providedIn: 'root' })
export class SharedContentPricingStateService extends StateService {
  startingBreadcrumb$: Observable<Breadcrumb[]>;
  sessionToken$: Observable<SessionToken>;
  featureDevBreadcrumbs$: Observable<boolean>;
  isDistributorStockVisible$: Observable<boolean>;
  featureDevAlternates$: Observable<boolean>;
  isCurrencySymbolVisible$: Observable<boolean>;
  isAlternatesVisible$: Observable<boolean>;

  pricingRoute = '/pricing';
  priceResultsRoute = '/pricing/pricing-results';
  menuType = 'Home';

  constructor(
    mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private projectsFacade: SxuiProjectsFacade
  ) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    //startingBreadcrumb will be required change in the upcoming stories
    this.startingBreadcrumb$ = this.projectsFacade.bom$.pipe(
      map((bom) => {
        return [
          {
            id: 'bom',
            name: 'Bom',
            path: `/bom/${bom.id}`,
          },
        ];
      })
    );
    this.sessionToken$ = mepAuthenticateFacade.sessionToken$;
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );
    this.isDistributorStockVisible$ = of(environmentFeatures.showDistributorStock);
    this.featureDevAlternates$ = licenseFacade.featureDevAlternates$;
    this.isCurrencySymbolVisible$ = of(environmentFeatures.showCurrencySymbol);

    this.isAlternatesVisible$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_DEV_Alternates));
  }
}
