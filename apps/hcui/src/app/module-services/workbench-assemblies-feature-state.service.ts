import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';


import { StateService } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class WorkbenchAssembliesFeatureStateService extends StateService {
  featureFlag_CT_TrimbleCreatorReplacement$: Observable<boolean>;
  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.featureFlag_CT_TrimbleCreatorReplacement$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.CT_TrimbleCreatorReplacement ?? false));
  }
}