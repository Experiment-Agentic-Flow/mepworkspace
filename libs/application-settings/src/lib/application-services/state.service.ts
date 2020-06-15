import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/data-models/estimate-models';

export abstract class AppSettingsStateService {
  abstract clearCompanySettings(customerId: string);
  abstract selectedCustomer$: Observable<Customer>;
  abstract featureAppSettings$: Observable<boolean>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract showSwissRegion$: Observable<boolean>;
  abstract isIndustryRequired$: Observable<boolean>;
  abstract createLuckinsCustomer(name: string): Observable<string>;
  abstract createContractManagementDb(): Observable<boolean>;
}
