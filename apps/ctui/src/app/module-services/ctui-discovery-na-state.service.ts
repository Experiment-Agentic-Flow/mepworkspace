import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ctui/content-providers/feature';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CtuiDiscoveryNAStateService extends StateService {
  access3DViewer$: Observable<boolean>;
  constructor(private featureFlagsFacade: FeatureFlagsFacade) {
    super();
    this.access3DViewer$ = this.featureFlagsFacade.featureFlagData$.pipe(map((data) => false));
  }
}
