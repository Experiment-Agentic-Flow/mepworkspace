import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

export class UserSettingsPage {
    mcaaTokenButton = browser.element(by.id('mcaaTokenButton'));
    mccaaLinkDate = browser.element(by.id('mcaaLinkDate'));

    async clickMcaaTokenButton(): Promise<void> {
      await this.mcaaTokenButton.click();
      await browserWaitUntilUrlIs(browser.baseUrl + '/mcaaauthentication', 120000);
    }
}