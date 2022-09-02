import { Observable } from 'rxjs';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { Region, RegionLanguage } from '@hcworkspace/shared/application-settings/model';

export abstract class StateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract license$: Observable<TrimbleLicense>;

  abstract customerName$: Observable<string>;
  abstract customerId$: Observable<string>;
  abstract productSku$: Observable<string>;
  abstract appUserRoutePath$: Observable<string>;
  abstract applicationId$: Observable<string>;
  abstract improveIndustrySelectionEnabled$: Observable<boolean>;

  abstract createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string>;
}
