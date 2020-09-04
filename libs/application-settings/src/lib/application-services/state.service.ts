import { Observable } from 'rxjs';
import { Customer, Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { TrimbleLicense } from '@hcworkspace/meplicense';

export abstract class AppSettingsStateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract featureAppSettings$: Observable<boolean>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract showSwissRegion$: Observable<boolean>;
  abstract isIndustryRequired$: Observable<boolean>;
  abstract license$: Observable<TrimbleLicense>;

  abstract createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string>;
  abstract createContractManagementDb(): Observable<boolean>;
}
