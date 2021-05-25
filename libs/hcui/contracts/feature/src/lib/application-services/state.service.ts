import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract region$: Observable<Region>;
  abstract industry$: Observable<DiscriminatorIndustry>;
}
