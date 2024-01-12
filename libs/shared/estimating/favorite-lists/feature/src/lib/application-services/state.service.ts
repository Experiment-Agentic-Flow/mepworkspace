import { Component, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract componentProviders$: Observable<ContentProvider<Component>[]>;
  abstract applicationSettings$: Observable<ApplicationSettings>;
  abstract hvacFeatureEnabled$: Observable<boolean>;
  abstract isUkLicense$: Observable<boolean>;
  abstract region$: Observable<Region>;

  abstract getSearchConfigs(industry: string) : Observable<ContentSearchProviderConfig[]>;
}
