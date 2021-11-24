import { Observable } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

export abstract class StateService {
  // Initial (left-most) pricing breadcrumbs
  abstract startingBreadcrumb$: Observable<Breadcrumb[]>;

  // Path to pricing (e.g. "/summary/pricing")
  abstract pricingRoute: string;

  abstract myDistributors$: Observable<Distributor[]>;
  
  abstract loadMyDistributors();
}
