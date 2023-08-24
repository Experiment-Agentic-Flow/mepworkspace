
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract supportedRegionIndustries: RegionIndustries[];
}
