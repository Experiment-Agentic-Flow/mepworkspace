import { Observable } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';

export abstract class StateService {
  // Initial (left-most) pricing breadcrumbs
  abstract startingBreadcrumb$: Observable<Breadcrumb[]>;

  // Path to pricing (e.g. "/summary/pricing")
  abstract pricingRoute: string;

  // Path to pricing (e.g. "/summary/pricing/price-result")
  abstract priceResultsRoute: string;

  abstract myDistributors$: Observable<Distributor[]>;

  abstract sessionToken$: Observable<SessionToken>;

  abstract loadMyDistributors();
}
