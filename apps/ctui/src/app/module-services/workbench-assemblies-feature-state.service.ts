import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';


import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { StateService } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesFeatureStateService extends StateService {
  featureFlag_CT_TrimbleCreatorReplacement$: Observable<boolean>;
  constructor(private featureFlagsFacade: FeatureFlagsFacade) {
    super();
    this.featureFlag_CT_TrimbleCreatorReplacement$ = this.featureFlagsFacade.featureFlagData$.pipe(map((data) => data.CT_TrimbleCreatorReplacement ?? false));
  }
}