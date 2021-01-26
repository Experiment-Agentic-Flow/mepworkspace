import { Observable } from 'rxjs';
import { DiscriminatorIndustry, FeatureToggleData } from '@hcworkspace/data-models/estimate-models';

export abstract class ItemManagerStateService {
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  featureFlagData$: Observable<FeatureToggleData>;
}
