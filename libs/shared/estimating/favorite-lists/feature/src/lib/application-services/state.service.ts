import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract hvacFeatureEnabled$: Observable<boolean>;

  abstract getSearchConfigs(industry: string) : Observable<ContentSearchProviderConfig[]>;
}
