import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract customer$: Observable<Customer>;
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract region$: Observable<Region>;
  abstract featureShowSiteUnderConstruction$: Observable<boolean>;
};
