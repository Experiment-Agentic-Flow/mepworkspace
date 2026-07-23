import { Observable } from 'rxjs';
import {
  ExtractReport,
  IntegratedDistributor,
  IntegratedDistributorsFilters,
} from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract integratedDistributorsResults$: Observable<IntegratedDistributor[]>;
  abstract integratedDistributorsFilters$: Observable<IntegratedDistributorsFilters>;
  abstract isExtractReportFailure$: Observable<void>;

  abstract showSpinner();
  abstract hideSpinner();
  abstract showToastMessage(toastMessageConfig: any);
  abstract extractReport(request: ExtractReport);
  abstract filterIntegratedDistributors(filters: IntegratedDistributorsFilters | null);
}
