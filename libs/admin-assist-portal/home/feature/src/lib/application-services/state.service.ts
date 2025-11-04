import { Observable } from 'rxjs';
import { DistributorsSummary } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract isLoadDistributorsSummaryFailure$: Observable<void>;
  abstract distributorsSummary$: Observable<DistributorsSummary>;

  abstract getDistributorsSummary();
}