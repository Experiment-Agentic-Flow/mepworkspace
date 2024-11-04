import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract selectedEstimate$: Observable<any>;
  abstract isLicenseLoaded$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract isFlagsLoaded$: Observable<boolean>;
  abstract laborUnits$: Observable<LaborUnits>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
}
