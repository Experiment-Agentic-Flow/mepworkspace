import { Observable } from 'rxjs';
export abstract class AppSettingsStateService {
  abstract featureAppSettings$: Observable<boolean>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract showSwissRegion$: Observable<boolean>;
  abstract isIndustryRequired$: Observable<boolean>;

  abstract clearCompanySettings(customerId: string);
  abstract createLuckinsCustomer(name: string): Observable<string>;
  abstract createContractManagementDb(): Observable<boolean>;
}
