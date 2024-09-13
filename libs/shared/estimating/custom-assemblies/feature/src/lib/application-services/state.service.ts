import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract contentSearchProvidersConfig$: Observable<ContentSearchProviderConfig[]>;
  abstract selectedCustomerId$: Observable<string>;
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
}
