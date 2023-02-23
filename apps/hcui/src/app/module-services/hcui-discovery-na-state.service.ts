import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { StateService } from '@hcworkspace/ctui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class HcuiDiscoveryNAStateService extends StateService {
  access3DViewer$: Observable<boolean>;
  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.access3DViewer$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.CT_Access3DViewer));
  }
}
