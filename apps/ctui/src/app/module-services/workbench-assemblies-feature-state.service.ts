import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { StateService } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';

  // TODO - to be removed when isTrimbleCreatorReplacementActive is deleted
@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesFeatureStateService extends StateService {
  featureFlag_CT_TrimbleCreatorReplacement$: Observable<boolean>;
  constructor(private featureFlagsFacade: FeatureFlagsFacade) {
    super();
    this.featureFlag_CT_TrimbleCreatorReplacement$ = this.featureFlagsFacade.featureFlagData$.pipe(map((data) => data.CT_TrimbleCreatorReplacement ?? false));
  }
}