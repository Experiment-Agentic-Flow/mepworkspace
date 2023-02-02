import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { StateService } from '../../../../../libs/ctui/content-providers/feature/src/lib/aplication-services/state.service';
import { LicenseFacade } from '../../../../../libs/shared/platform/mep-license/data-access/src/lib/+state/license/license.facade';

@Injectable({ providedIn: 'root' })
export class CtuiDiscoveryNAStateService extends StateService {
  access3DViewer$: Observable<boolean>;
  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.access3DViewer$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.CT_Access3DViewer));
  }
}
