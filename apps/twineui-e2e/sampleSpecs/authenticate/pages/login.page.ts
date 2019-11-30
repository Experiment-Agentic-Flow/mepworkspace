import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs } from '../../../../../common_e2e_files/utils/browser-wait-helper.util';

export class LoginPage {

  static timeout = 60000;

  username = browser.driver.findElement(by.id('user'));
  password = browser.driver.findElement(by.id('password'));
  signInButton = browser.driver.findElement(by.id('signin'));

  public async enterUsername(name: string): Promise<void> {

    await this.username.clear();

    await this.username.sendKeys(name);

  };

  public async enterPassword(password: string): Promise<void> {

    await this.password.clear();

    await this.password.sendKeys(password);

  };

  public async clickSignInButton(): Promise<void> {

    await this.signInButton.click();

    // await browserWaitUntilUrlIs(browser.baseUrl + 'libraries', LoginPage.timeout);

  };

  public async login(name: string, password: string): Promise<void> {

    await this.enterUsername(name);

    await this.enterPassword(password);

    await this.clickSignInButton();
    
  };
};