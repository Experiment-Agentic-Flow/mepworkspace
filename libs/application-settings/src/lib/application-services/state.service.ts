import { Observable } from 'rxjs';
import { Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license/data-access'
export abstract class AppSettingsStateService {
  //abstract selectedCustomer$: Observable<Customer>;
  abstract customerName$: Observable<string>;
  abstract customerId$: Observable<string>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  //abstract license$: Observable<TrimbleLicense>;
  abstract productSku$: Observable<string>;
  abstract appUserRoutePath$: Observable<string>;

  abstract createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string>;
}
