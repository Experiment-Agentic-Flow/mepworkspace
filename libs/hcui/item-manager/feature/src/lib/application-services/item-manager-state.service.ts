import { Observable } from 'rxjs';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

export abstract class ItemManagerStateService {
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
}
