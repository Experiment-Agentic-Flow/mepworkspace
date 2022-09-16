import { DiscoveryItemViewModel } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract getMultipleItemsDetails(itemIds: string[]): Observable<DiscoveryItemViewModel[]>;  
}
