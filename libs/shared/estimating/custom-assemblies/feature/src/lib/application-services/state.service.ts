import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract contentSearchProvidersConfig$: Observable<ContentSearchProviderConfig[]>;
  abstract selectedCustomerId$: Observable<string>;
}
