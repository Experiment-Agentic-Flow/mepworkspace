/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { browser } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get(browser.baseUrl) as Promise<any>;
  }
}
