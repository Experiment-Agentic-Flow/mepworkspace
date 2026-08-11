import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  MepAuthenticateFacade,
  MepCredentialService,
  SessionToken,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { take } from 'rxjs';

@Component({
  selector: 'ai-support-assistant-login',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class LoginComponent {
  public window = window;

  constructor(
    activatedRoute: ActivatedRoute,
    mepAuthenticateFacade: MepAuthenticateFacade,
    mepCredentialService: MepCredentialService
  ) {
    activatedRoute.queryParams.pipe(take(1)).subscribe((queryParams) => {
      const redirectUrl = mepCredentialService.redirectUrl;
      const clientIdQ = mepCredentialService.clientIdQ;
      const clientId = mepCredentialService.consumerKey;
      const productId = mepCredentialService.productId;
      const isAutomation = new URL(this.window.location.href).searchParams.get('automation');
      const { code, accesstoken, token } = queryParams;

      const accessToken = accesstoken || token;
      if (accessToken) {
        const sessionToken: SessionToken = {
          uuid: '',
          expires: '',
          accessToken: accessToken,
          idToken: '',
          name: '',
          email: '',
          roles: [],
          jwt: '',
          licenseId: '',
          customerId: '',
        };
        mepAuthenticateFacade.authorize(accessToken);
        mepAuthenticateFacade.setToken(sessionToken);
      } else if (code === undefined) {
        const tpaasUrl = isAutomation
          ? mepCredentialService.tpaasUrl?.replace('?', '?identity_provider=trimble_automation&')
          : mepCredentialService.tpaasUrl;

        this.window.location.href = tpaasUrl + redirectUrl + clientIdQ + clientId;
      } else {
        mepAuthenticateFacade.login(code, productId);
      }
    });
  }
}
