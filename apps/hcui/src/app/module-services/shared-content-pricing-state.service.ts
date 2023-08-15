import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { StateService } from '@hcworkspace/shared/content/distributor/pricing/feature';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SharedContentPricingStateService extends StateService {
  startingBreadcrumb$: Observable<Breadcrumb[]>;
  sessionToken$: Observable<SessionToken>;

  pricingRoute = '/summary/pricing';
  priceResultsRoute = '/summary/pricing/pricing-results';
  menuType = 'Estimates';
  featureDevBreadcrumbs$: Observable<boolean>;
  isDistributorStockVisible$: Observable<boolean>;
  featureDevAlternates$: Observable<boolean>;
  isCurrencySymbolVisible$: Observable<boolean>;
  isAlternatesVisible$: Observable<boolean>;

  constructor(
    navigationFacade: NavigationFacade,
    translocoService: TranslocoService,
    mepAuthenticateFacade: MepAuthenticateFacade,
    licenseFacade: LicenseFacade
  ) {
    super();
    const featureFlagData$ = licenseFacade.featureFlagData$;
    const environmentFeatures = environment.features;
    const menuText$ = translocoService.selectTranslateObject('menu');
    this.startingBreadcrumb$ = navigationFacade.title$.pipe(
      withLatestFrom(menuText$),
      map(([title, menuText]) => [
        {
          name: title,
          path: '/summary',
        },
        {
          name: menuText.summary,
          path: '/summary',
        },
      ])
    );
    this.sessionToken$ = mepAuthenticateFacade.sessionToken$;
    this.featureDevBreadcrumbs$ = featureFlagData$.pipe(
      map((data) => data.TruEst_DEV_Breadcrumbs || environmentFeatures.showBreadcrumbs)
    );
    this.isDistributorStockVisible$ = of(environmentFeatures.showDistributorStock);
    this.featureDevAlternates$ = licenseFacade.featureDevAlternates$;
    this.isCurrencySymbolVisible$ = of(environmentFeatures.showCurrencySymbol);


    this.isAlternatesVisible$ = featureFlagData$.pipe(map((data) => data.SX_DEV_Alternates));
  }
}
