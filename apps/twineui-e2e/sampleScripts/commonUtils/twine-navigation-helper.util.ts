import { browser, by } from "protractor";
import { browserWaitUntilElementIsClickable } from "../../../../common_e2e_files/utils/browser-wait-helper.util";
import { LogInPage } from "../authenticate/pages/login.page";

export class TwineNavigationHelperUtil { 
  static timeOut = 120000;

  async navigateToLogInUrl(): Promise<void> {
    const logInPage = new LogInPage();
    
    await browser.get(browser.params.baseUrl);
    await browserWaitUntilElementIsClickable(logInPage.signInButton, TwineNavigationHelperUtil.timeOut);
  }
}