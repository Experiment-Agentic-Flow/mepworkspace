import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
@Injectable({ providedIn: 'root' })
export class AutomaticFittingsDataAccessStateService extends StateService {
  featureDevNodeSolver$: Observable<boolean>;
  userId$: Observable<string>;
  userName$: Observable<string>;

  constructor(private licenseFacade: LicenseFacade, private mepAuthenticationFacade: MepAuthenticateFacade) {

    super();
    this.featureDevNodeSolver$ = this.licenseFacade.featureDevNodeSolver$;
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$=this.mepAuthenticationFacade.userName$;
  }
}
