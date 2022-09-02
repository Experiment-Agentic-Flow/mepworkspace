import { Observable } from 'rxjs';
import { Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
export abstract class AppSettingsStateService {
  abstract customerName$: Observable<string>;
  abstract customerId$: Observable<string>;
  abstract featureFlagsLoaded$: Observable<boolean>;
  abstract productSku$: Observable<string>;
  abstract appUserRoutePath$: Observable<string>;
  abstract applicationId$: Observable<string>
  abstract improveIndustrySelectionEnabled$: Observable<boolean>;

  abstract createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string>;
}
