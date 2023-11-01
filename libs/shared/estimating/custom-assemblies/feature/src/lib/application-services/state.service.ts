
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract selectedCustomerId$: Observable<string>;
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract access3DViewer$: Observable<boolean>;
  abstract accessCraftTableEnabled$: Observable<boolean>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
  abstract supportedRegionIndustries: RegionIndustries[];
}
