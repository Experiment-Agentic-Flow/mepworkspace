import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { Observable } from "rxjs";

export abstract class ContentProviderItemLibraryFeatureStateService {
  abstract currentIndustry$: Observable<string>;
  abstract featureFlagData$: Observable<FeatureToggleData>
}
