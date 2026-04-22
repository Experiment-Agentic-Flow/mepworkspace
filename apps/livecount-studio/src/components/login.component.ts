import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { setMepSessionToken, setTidAccessToken, setTidIdToken } from '../utils/access';
import {
  livecountInternalScopeName,
  mepAuthenticationUrl,
  studioMepAuthProductId,
  studioTidClientId,
  studioTidClientName,
  tidUrl,
} from '../utils/studio-env';

@Component({
  standalone: true,
  selector: 'lcs-login',
  template: `
    @if (failed()) {
      <i>Login failed. <a href="/login">Try again.</a></i>
    } @else if (redirecting) {
      <i>Login in progress | Getting credentials...</i>
    } @else {
      <i>Login in progress | Creating session...</i>
    }
  `,
  styles: `
    :host {
      display: block;
      margin: 8px;
    }
  `,
})
export class LoginComponent {
  readonly redirecting: boolean;
  readonly failed = signal(false);

  private readonly redirectUri = `${window.location.origin}/login`;

  constructor() {
    const { code, automation } = inject(ActivatedRoute).snapshot.queryParams;
    this.redirecting = !code;

    try {
      if (code) {
        this.setAccessTokenFromCode_redirectToHomepage(code).catch((err) => this.fail(err));
      } else {
        this.redirectToTidAuthorizeWithCode({ isAutomation: automation != undefined });
      }
    } catch (err) {
      this.fail(err);
    }
  }

  private async setAccessTokenFromCode_redirectToHomepage(code: string) {
    const url = new URL(`${mepAuthenticationUrl()}/v3/authentication/${code}/${studioMepAuthProductId()}`);
    url.searchParams.set('redirect_uri', this.redirectUri);

    const response = await fetch(url, { method: 'POST' });
    const { accessToken, jwt, idToken } = await response.json();

    setTidAccessToken(accessToken);
    setTidIdToken(idToken);
    setMepSessionToken(jwt);

    window.location.href = '/';
  }

  private redirectToTidAuthorizeWithCode(options: { isAutomation: boolean }) {
    const url = new URL(`${tidUrl()}/oauth/authorize`);
    url.searchParams.set('scope', `openid ${studioTidClientName()} ${livecountInternalScopeName()}`);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('redirect_uri', this.redirectUri);
    url.searchParams.set('client_id', studioTidClientId());
    if (options.isAutomation) {
      // https://docs.trimblecloud.com/trimble-identity/content/how-to-guides/tid-test-automation/
      url.searchParams.set('identity_provider', 'trimble_automation');
    }

    window.location.href = url.toString();
  }

  private fail(err: any) {
    this.failed.set(true);
    console.error('Login error', err);
  }
}
