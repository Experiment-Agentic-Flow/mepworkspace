import { Observable } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
export abstract class StateService {
  abstract isSearchItemEnabled$: Observable<boolean>;
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
}
