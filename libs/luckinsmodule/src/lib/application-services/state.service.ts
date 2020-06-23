import { Observable } from 'rxjs';
import { LuckinsItemPriceUpdate } from '@hcworkspace/shared/content-providers/luckins/data-access';

export abstract class StateService {
  selectedEstimateId$: Observable<string>;
  summaryLuckinsPricedItems$: Observable<LuckinsItemPriceUpdate[]>;
}
