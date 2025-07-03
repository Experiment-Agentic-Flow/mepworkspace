import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { setTidAccessToken } from '../utils/access';
import {
  lcInternalJobsV1DevScopeName,
  lcInternalMeasurementsV1DevScopeName,
  mepAuthenticationUrl,
  studioMepAuthProductId,
  studioTidClientId,
  studioTidClientName,
  tidUrl,
} from '../utils/studio-env';

@Component({
  standalone: true,
  selector: 'lcs-login',
  template: `<i>Logging in...</i>`,
})
export class LoginComponent {
  constructor() {
    const { code } = inject(ActivatedRoute).snapshot.queryParams;
    if (code) {
      this.setAccessTokenFromCode_redirectToHomepage(code);
    } else {
      this.redirectToTidAuthorizeWithCode();
    }
  }

  private async setAccessTokenFromCode_redirectToHomepage(code: string) {
    const response = await fetch(`${mepAuthenticationUrl()}/v3/authentication/${code}/${studioMepAuthProductId()}`, {
      method: 'POST',
    });
    const { accessToken } = await response.json();
    setTidAccessToken(accessToken);
    window.location.href = '/';
  }

  private redirectToTidAuthorizeWithCode() {
    const url = new URL(`${tidUrl()}/oauth/authorize`);
    url.searchParams.set(
      'scope',
      `openid ${studioTidClientName()} ${lcInternalJobsV1DevScopeName()} ${lcInternalMeasurementsV1DevScopeName()}`
    );
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('redirect_uri', `${window.location.origin}/login`);
    url.searchParams.set('client_id', studioTidClientId());

    window.location.href = url.toString();
  }
}
