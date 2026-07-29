import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import {
  MepAuthenticateFacade,
  MepCredentialService,
  SessionToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({
  providedIn: 'root',
})
/**
 * The purpose of this guard is to handle the login behavior: either direct login in the app using Tid or by passing an accessToken parameter
 * The direct login is supported for easier debugging and E2E automation. The desktop clients should always use the accessToken parameter
 */
export class DesktopAccessTokenLoginGuard {
  public window = window;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const redirectUrl = this.mepCredentialService.redirectUrl;
    const clientIdQ = this.mepCredentialService.clientIdQ;
    const clientId = this.mepCredentialService.consumerKey;
    const productId = this.mepCredentialService.productId;
    const isAutomation = new URL(this.window.location.href).searchParams.get('automation');
    const { code, accesstoken, token } = route.queryParams;

    const accessToken = accesstoken || token;
    if (accessToken) {
      const sessionToken: SessionToken = {
        accessToken: accessToken,
        uuid: '',
        expires: '',
        name: '',
        email: '',
        roles: [],
        jwt: '',
        licenseId: '',
        customerId: '',
      };
      // We only need the access token to make the API calls to ExtendedProjectService
      // Since we don't need licensing and other MEP services we don't need the authorization service
      // Therefore just set the token directly
      this.mepAuthenticateFacade.setToken(sessionToken);
      return true;
    } else if (code === undefined) {
      const tpaasUrl = isAutomation
        ? this.mepCredentialService.tpaasUrl?.replace('?', '?identity_provider=trimble_automation&')
        : this.mepCredentialService.tpaasUrl;
      this.window.location.href = tpaasUrl + redirectUrl + clientIdQ + clientId;
    } else {
      this.mepAuthenticateFacade.login(code, productId);
    }

    return false;
  }
}
