import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract hvacFeatureEnabled$: Observable<boolean>;

  abstract getProviders(industry: string) : Observable<ContentSearchProviderConfig[]>;
}
