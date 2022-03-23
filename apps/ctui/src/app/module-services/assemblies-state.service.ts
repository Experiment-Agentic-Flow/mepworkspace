import { StateService } from '@hcworkspace/ctui/assemblies/feature';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';

@Injectable({ providedIn: 'root' })
export class AssembliesStateService extends StateService {

  sessionToken$: Observable<SessionToken>;



  constructor(
    mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
    this.sessionToken$ = mepAuthenticateFacade.sessionToken$;
  }
}
