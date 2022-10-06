import { Observable } from 'rxjs';
import { CompanySettings, DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';

export abstract class LayersStateService {
  abstract accessToken$: Observable<string>;
  abstract customerId$: Observable<string>;
  abstract estimateId$: Observable<string>;
}
