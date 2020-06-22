import { by, element, browser } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../../../../common_e2e_files/utils/browser-wait-helper.util';
import { CostLibraryCardsPage } from '../../costLibraryCards/pages/cost-library-cards.page';
import { SystemLevelTablePage } from '../../systemLevelTable/pages/system-level-table.page';

const params = browser.params;
const costLibraryCardsPage = new CostLibraryCardsPage();
const systemLevelTablePage = new SystemLevelTablePage(); 

export class LogInPage {

  static timeout = 60000;

  username = element(by.id('user'));
  password = element(by.id('password'));
  signInButton = element(by.id('signin'));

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
    // await browserWaitUntilVisibilityOf(costLibraryCardsPage.costLibraryCardNames.first(), LogInPage.timeout);
    
    if (params.baseUrl === 'https://stg-twine.trimbleplatform.ninja/') {
      await browserWaitUntilVisibilityOf(systemLevelTablePage.goButtonGainSite, LogInPage.timeout);
    };
  };

  public async logIn(): Promise<void> {
    await browser.manage().window().maximize();
    browser.manage().timeouts().implicitlyWait(6000);
    
    await this.enterUsername();
    await this.enterPassword();
    await this.clickSignInButton();
  };

};