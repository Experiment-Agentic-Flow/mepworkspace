import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Currency } from '@hcworkspace/utils-common';
import { AuthFacade } from '@hcworkspace/persist';

export abstract class StateService {
  abstract contentProvider$: Observable<ContentProviderConfig>;
  abstract currency$: Observable<Currency>;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedPhysicalDrawingId$: Observable<string>;
  abstract selectedDrawingId$: Observable<string>;
  abstract accessToken$: Observable<string>;
}
