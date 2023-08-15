import { Observable } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

export abstract class StateService {
  // Initial (left-most) pricing breadcrumbs
  abstract startingBreadcrumb$: Observable<Breadcrumb[]>;

  // Path to pricing (e.g. "/summary/pricing")
  abstract pricingRoute: string;

  // route menu path
  abstract menuType: string;

  // Path to pricing (e.g. "/summary/pricing/price-result")
  abstract priceResultsRoute: string;

  abstract sessionToken$: Observable<SessionToken>;
  abstract featureDevBreadcrumbs$: Observable<boolean>;
  abstract isDistributorStockVisible$: Observable<boolean>;
  abstract featureDevAlternates$: Observable<boolean>;
  abstract isCurrencySymbolVisible$: Observable<boolean>;

  abstract isAlternatesVisible$: Observable<boolean>;
}
