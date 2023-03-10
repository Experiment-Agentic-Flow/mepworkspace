import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { TakeoffPartView } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract contentViewType$: Observable<ContentViewType>;
  abstract region$: Observable<Region>;
  abstract customItem$: Observable<TakeoffPartView>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract hideSystems$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract isUkLicense$: Observable<boolean>;
}
