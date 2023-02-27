import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Observable } from 'rxjs';

export abstract class TakeoffAssembliesStateService {
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
}
