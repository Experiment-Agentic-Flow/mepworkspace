import { Observable } from 'rxjs';
import { ExtractReport, ReportResults } from '@hcworkspace/admin-assist-portal/app';

export abstract class StateService {
  abstract formattedReportResult$: Observable<any[0]>;
  abstract isExtractReportFailure$: Observable<void>;

  abstract showSpinner();
  abstract hideSpinner();
  abstract showToastMessage(toastMessageConfig: any);
  abstract extractReport(request: ExtractReport);
}
