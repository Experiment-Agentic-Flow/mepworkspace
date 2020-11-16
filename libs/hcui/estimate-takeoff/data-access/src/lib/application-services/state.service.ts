import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProviderConfig[]>;
}
