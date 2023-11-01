import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class HcuiTakeoffLibraryFeatureStateService {
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  abstract currency$: Observable<string>;
}
