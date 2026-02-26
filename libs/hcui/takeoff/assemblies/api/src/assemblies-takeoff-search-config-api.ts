import { Observable } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';

export abstract class AssembliesTakeoffSearchConfigApi {
  abstract searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
}
