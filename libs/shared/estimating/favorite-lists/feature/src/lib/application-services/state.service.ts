import { Assembly, Component, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract assemblyProviders$: Observable<ContentProvider<Assembly>[]>;
  abstract componentProviders$: Observable<ContentProvider<Component>[]>;
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract isUkLicense$: Observable<boolean>;

  abstract getSearchConfigs() : Observable<ContentSearchProviderConfig[]>;
}
