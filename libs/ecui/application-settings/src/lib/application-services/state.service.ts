import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable } from 'rxjs';
export abstract class AppSettingsStateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract featureAppSettings$: Observable<boolean>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract showSwissRegion$: Observable<boolean>;
  abstract isIndustryRequired$: Observable<boolean>;

  abstract clearCompanySettings(customerId: string);
  abstract createLuckinsCustomer(name: string): Observable<string>;
  abstract createContractManagementDb(): Observable<boolean>;
}
