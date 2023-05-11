import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';

export abstract class HcuiTakeoffLibraryFeatureStateService {
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract currency$: Observable<string>;
}
