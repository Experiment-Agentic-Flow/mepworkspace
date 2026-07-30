import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
@Injectable({ providedIn: 'root' })
export class AssetIqPortalStateService {

  isAuthenticated$: Observable<boolean>;
  validAuthentication$: Observable<boolean>;
  sessionToken$: Observable<SessionToken>;
 
  constructor(
    private mepAuthenticationFacade: MepAuthenticateFacade,
  ) {
  
    this.sessionToken$ = this.mepAuthenticationFacade.sessionToken$;
    this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
    this.validAuthentication$ = this.mepAuthenticationFacade.validAuthentication$;
  
  }

  logout(logoutUrl: string) {
    this.mepAuthenticationFacade.logout(logoutUrl);
  }
 
}
