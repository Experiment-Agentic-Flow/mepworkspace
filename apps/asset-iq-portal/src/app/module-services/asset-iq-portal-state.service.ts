import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({ providedIn: 'root' })
export class AssetIqPortalStateService {
  isAuthenticated$: Observable<boolean>;
  validAuthentication$: Observable<boolean>;
  sessionToken$: Observable<SessionToken | null>;

  constructor(private authenticateApi: AuthenticateApi) {
    this.sessionToken$ = this.authenticateApi.sessionToken$;
    this.isAuthenticated$ = this.authenticateApi.isAuthenticated$;
    this.validAuthentication$ = this.authenticateApi.validAuthentication$;
  }

  logout(logoutUrl: string) {
    this.authenticateApi.logout(logoutUrl);
  }
}
