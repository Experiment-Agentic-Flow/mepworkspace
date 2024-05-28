
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract selectedCustomerId$: Observable<string>;
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract accessCraftTableEnabled$: Observable<boolean>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
  abstract assemblyItemsEnhancements$: Observable<boolean>;
}
