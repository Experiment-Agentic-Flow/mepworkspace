import { Observable } from 'rxjs';
import { Region, RegionLanguage } from '@hcworkspace/shared/application-settings/model';

export abstract class StateService {
  abstract customerName$: Observable<string>;
  abstract applicationId$: Observable<string>;
  abstract improveIndustrySelectionEnabled$: Observable<boolean>;
  abstract hvacIndustryEnabled$: Observable<boolean>;

  abstract createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string>;
}
