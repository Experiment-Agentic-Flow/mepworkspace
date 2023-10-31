import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { MepAuthenticateFacade, MepCredentialService, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({
  providedIn: 'root',
})
/**
 * The purpose of this class is not to block the access to any route, but to
 * store the licenseId passed in as an argument to the load url (when the app is called from the desktop app browser)
 */
export class DesktopAccessTokenLoginGuard  {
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
      const sessionToken : SessionToken = {
        accessToken: accessToken,
        uuid: '',
        expires: '',
        name: '',
        email: '',
        roles: [],
        jwt: ''
      };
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
