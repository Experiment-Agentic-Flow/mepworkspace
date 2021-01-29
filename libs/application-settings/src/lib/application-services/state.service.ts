import { Observable } from 'rxjs';
import { Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { Customer, TrimbleLicense } from '@hcworkspace/hcui/mep-license/data-access'
export abstract class AppSettingsStateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract featureAppSettings$: Observable<boolean>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract license$: Observable<TrimbleLicense>;

  abstract createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string>;
  abstract createContractManagementDb(name: string, region: Region): Observable<boolean>;
}
