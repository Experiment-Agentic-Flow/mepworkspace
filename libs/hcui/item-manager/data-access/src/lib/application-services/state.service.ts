import { Region } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class StateService { 
  abstract getLuckinsItemDetails(itemId): Observable<any>;
  abstract region$: Observable<Region>
  abstract isTopazDiscoveryEnabled$: Observable<boolean>;
}
