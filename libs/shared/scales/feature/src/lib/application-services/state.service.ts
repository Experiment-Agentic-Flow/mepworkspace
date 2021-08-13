import { Observable } from 'rxjs';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

export abstract class StateService {
  abstract companySettings$: Observable<CompanySettings>;
}