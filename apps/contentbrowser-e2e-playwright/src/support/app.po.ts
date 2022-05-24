/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import config from '../../playwright.config';

export class AppPage {
  readonly stringEmpty = '';
  readonly url: string;
  readonly username: string;
  readonly password: string;

  constructor(url: string, username: string, password: string) {
    this.url = url;
    this.username = username;
    this.password = password;
  }

  request = require('superagent');

  computeUrl(accessToken: string, page?: string, productType?: string, trimbleId?: string) {
    let url = page ? config.use.baseURL + page : config.use.baseURL;
    url += '?';
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;
    url += productType ? 'producttype=' + productType + '&' : this.stringEmpty;
    url += accessToken ? 'e2etoken=' + accessToken + '&' : this.stringEmpty;
    url += trimbleId ? 'e2etrimbleid=' + trimbleId : this.stringEmpty;

    return url;
  }

  async getAccessToken() {
    const jsonContent = {
      username: `${this.username}`,
      password: `${this.password}`,
    };
    return await this.request
      .post(`${this.url}authentications/v3/Authentication/testing/`)
      .send(jsonContent)
      .set('Content-Type', 'application/json');
  }
}
