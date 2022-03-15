import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate } from '@angular/router';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { MepCredentialService } from '../services/mep-credential.service';

@Injectable({
  providedIn: 'root',
})
export class MepLoginAuthenticateGuard implements CanActivate {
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
    const { code, accesstoken: accessToken } = route.queryParams;

    const tpaasUrl = isAutomation === 'true'?
      this.mepCredentialService.tpaasUrl?.replace('?', '?identity_provider=trimble_automation&')
    : this.mepCredentialService.tpaasUrl;


    if (accessToken) {
      this.mepAuthenticateFacade.authorize(accessToken);
    } else if (code === undefined) {
      this.window.location.href = tpaasUrl + redirectUrl + clientIdQ + clientId;
    } else {
      this.mepAuthenticateFacade.login(code, productId);
    }

    return false;
  }
}
