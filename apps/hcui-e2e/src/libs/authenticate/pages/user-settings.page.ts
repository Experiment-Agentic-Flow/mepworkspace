import { browser, by } from 'protractor';
import { EnterMcaaTokenPopUpPage } from './enter-MCAA-token-pop-up.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';

export class UserSettingsPage {
    mcaaTokenButton = browser.element(by.id('mcaaTokenButton'));

    async clickMcaaTokenButton(): Promise<void> {
      const enterMcaaTokenPopUpPage = new EnterMcaaTokenPopUpPage();

      await this.mcaaTokenButton.click();
      await browserWaitUntilVisibilityOf(enterMcaaTokenPopUpPage.enterMcaaPopUpTitle, 120000);
  }
}