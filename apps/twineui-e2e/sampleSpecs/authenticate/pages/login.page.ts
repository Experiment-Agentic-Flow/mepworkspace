import { by } from 'protractor';
import { browser } from "protractor";
import { LibrariesPage } from '../../libraries/pages/libraries.page';
import { browserWaitUntilVisibilityOf } from '../../../../../common_e2e_files/utils/browser-wait-helper.util';

const params = browser.params;
const librariesPage = new LibrariesPage();

export class LogInPage {

  static timeout = 60000;

  username = browser.driver.findElement(by.id('user'));
  password = browser.driver.findElement(by.id('password'));
  signInButton = browser.driver.findElement(by.id('signin'));

  public async enterUsername(): Promise<void> {

    await this.username.clear();

    await this.username.sendKeys(params.username);

  };

  public async enterPassword(): Promise<void> {

    await this.password.clear();

    await this.password.sendKeys(params.password);

  };

  public async clickSignInButton(): Promise<void> {

    await this.signInButton.click();

    await browserWaitUntilVisibilityOf(librariesPage.costLibrariesMoreMenuButton.last(), LogInPage.timeout);

  };

  public async logIn(): Promise<void> {

    await browser.manage().window().maximize();

    browser.manage().timeouts().implicitlyWait(6000);

    await this.enterUsername();

    await this.enterPassword();

    await this.clickSignInButton();

  };

};