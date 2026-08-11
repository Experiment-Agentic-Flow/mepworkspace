import { Component, ChangeDetectionStrategy } from '@angular/core';
import { template } from 'lodash-es';
import { tidUrl } from '../utils/studio-env';
import { tidIdToken } from '../utils/access';

@Component({
  template: ` <i>Logout in progress...</i> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: `
    :host {
      display: block;
      margin: 8px;
    }
  `,
})
export class LogoutComponent {
  constructor() {
    // https://docs.trimblecloud.com/identity/docs/content/how-to-guides/integrate_signin/tid-implement-sign-out/#example-of-the-sign-out-url-format

    const url = new URL(`${tidUrl()}/oauth/logout`);

    const idToken = tidIdToken();
    if (idToken) {
      url.searchParams.set('id_token_hint', idToken);
      url.searchParams.set('post_logout_redirect_uri', `${window.location.origin}/login`);
    }

    window.location.href = url.toString();
  }
}
