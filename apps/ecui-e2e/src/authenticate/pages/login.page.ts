import { by, element, browser } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { CostLibraryCardsPage } from '../../costLibraryCards/pages/cost-library-cards.page';
import { SystemLevelTablePage } from '../../systemLevelTable/pages/system-level-table.page';

const params = browser.params;
const costLibraryCardsPage = new CostLibraryCardsPage();
const systemLevelTablePage = new SystemLevelTablePage();

export class LogInPage {
  static timeout = 60000;

  acceptAllCookies = element(by.css("div [id = 'onetrust-accept-btn-handler']"));
  username = element(by.css("div input[name = 'username']"));
  nextButton = element(by.css("div [name = 'username-submit']"));
  password = element(by.css("div input[name = 'password']"));
  signInButton = element(by.css("div [name = 'password-submit']"));

  public async clickAcceptAllCookies() {
    await browser.sleep(3000);
    try {
      const result = await this.acceptAllCookies.isDisplayed();
      if (result === true) {
        await this.acceptAllCookies.click();
      }
    } catch (error) {}
  }

  public async enterUsername(): Promise<void> {
    await this.username.clear();
    await this.username.sendKeys(params.username);
  }

  public async clickNextButton() {
    await this.nextButton.click();
  }

  public async enterPassword(): Promise<void> {
    await this.password.clear();
    await this.password.sendKeys(params.password);
  }

  public async clickSignInButton(): Promise<void> {
    await this.signInButton.click();
    await browserWaitUntilVisibilityOf(costLibraryCardsPage.costLibraryCardNames.first(), LogInPage.timeout);

    // if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
    //   await browserWaitUntilVisibilityOf(systemLevelTablePage.goButtonGainSite, LogInPage.timeout);
    // }
  }

  public async logIn(): Promise<void> {
    await browser
      .manage()
      .window()
      .maximize();
    browser
      .manage()
      .timeouts()
      .implicitlyWait(6000);
    await this.clickAcceptAllCookies();
    await this.enterUsername();
    await this.clickNextButton();
    await this.enterPassword();
    await this.clickSignInButton();
  }
}
