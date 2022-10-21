import { DiscoveryItemViewModel } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract getItemsDetails(itemIds: string[]): Observable<DiscoveryItemViewModel[]>;
}
