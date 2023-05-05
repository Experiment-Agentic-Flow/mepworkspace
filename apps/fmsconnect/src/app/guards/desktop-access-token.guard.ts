import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FmsconnectFacade } from'@hcworkspace/fmsconnect/data-access';
import { TokenConfig } from '@hcworkspace/fmsconnect/model';

@Injectable({
  providedIn: 'root',
})
/**
 * The purpose of this class is not to block the access to any route, but to
 * store the accessToken passed in as an argument to the load url (when the app is called from the desktop app browser)
 */
export class DesktopAccessTokenGuard implements CanActivate {
  public window = window;

  constructor(private readonly mepAuthenticateFacade: MepAuthenticateFacade, private fmsconnectFacade: FmsconnectFacade) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const { accesstoken: accesstoken } = route.queryParams;

    if (!accesstoken) {
      return true;
    }
    const tokenConfig: TokenConfig = {
      accessToken: accesstoken,
      refreshToken: '',
    }
    this.fmsconnectFacade.setTokenConfig(tokenConfig);
    this.mepAuthenticateFacade.sessionToken$.subscribe((token) => {
      token.accessToken = accesstoken;
      this.mepAuthenticateFacade.setToken(token);
      const tokenConfig: TokenConfig = {
        accessToken: accesstoken,
        refreshToken: '',
      }
      this.fmsconnectFacade.setTokenConfig(tokenConfig);
      // // required to cause a fresh navigation using the new token
      // this.window.location = this.window.location;
    });

    return true;
  }
}
