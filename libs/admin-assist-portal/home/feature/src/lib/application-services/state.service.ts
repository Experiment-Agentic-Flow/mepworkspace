import { Observable } from 'rxjs';
import { DistributorSummary, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract sourcingReportsUrl: string;
  abstract userName$: Observable<string>;
  abstract isLoadDistributorSummaryFailure$: Observable<void>;
  abstract distributorSummary$: Observable<DistributorSummary>;

  abstract getDistributorSummary();
  abstract showToastMessage(toastMessageConfig: ToastMessageConfig);
}
