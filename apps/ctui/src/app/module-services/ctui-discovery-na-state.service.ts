import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { StateService } from '@hcworkspace/ctui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable({ providedIn: 'root' })
export class CtuiDiscoveryNAStateService extends StateService {
  access3DViewer$: Observable<boolean>;
  constructor(private featureFlagsFacade: FeatureFlagsFacade) {
    super();
    this.access3DViewer$ = this.featureFlagsFacade.featureFlagData$.pipe(map((data) => false));
  }
}
