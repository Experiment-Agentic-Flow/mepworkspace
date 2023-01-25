import { DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { Observable } from "rxjs";

export abstract class ContentProviderItemLibraryFeatureStateService {
  abstract currentIndustry$: Observable<DiscriminatorIndustry>;
  abstract featureFlagData$: Observable<FeatureToggleData>
}
