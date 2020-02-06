import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

export class UserSettingsPage {
  mcaaTokenButton = browser.element(by.id('mcaaTokenButton'));
  mcaaLinkDate = browser.element(by.id('mcaaLinkDate'));
  signOutButton = browser.element(by.id("settingsLogout"));
  signOutPromptButton = browser.element.all(by.css(".dx-button-content")).last();

  async clickMcaaTokenButton(): Promise<void> {
    await this.mcaaTokenButton.click();
    await browserWaitUntilUrlIs(browser.baseUrl + '/mcaaauthentication', 120000);
  }

  async getCurrentdate(): Promise<string> {
    const today = new Date();

    const options = {
      year: "2-digit",
      month: "numeric",
      day: "numeric"
    };

    const formattedToday = today.toLocaleDateString("en", options);
    return formattedToday;
  }

  async clickSignOutButton(): Promise<void> {
    await this.signOutButton.click();
  }

  async clickSignOutPromptButton(): Promise<void> {
    await this.signOutPromptButton.click();
  }
}