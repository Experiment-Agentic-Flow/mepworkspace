import { by, element, browser } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';
import { SLTGlobals } from '../../../twineui-e2e/src/globals/system-level-table-global';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class HeaderPage {
  CompanyName = element(by.css('[class="company-name"]'));
  EstimateName = element(by.css('[data-test="selected-estimate-name"]'));
  ItemManagerLink = element(by.id('itemManagerMenuLink'));
  UserName = element(by.css('[class="user-name"]'));
  UserSettings = element(by.id('userSettings'));
  SignOutButton = element(by.id('settingsLogout'));
  SignOutPopupButton = element(by.css('[aria-label="Sign Out"]'));
  MenuOnTakeoffScreenButton = element(by.id('verticalMenuOpen'));
  CloseoutLinkOnMenuOnTakeoffScreen = element(by.css('[data-test="closeout-link"]'));

  public async GetEstimateName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EstimateName);

    return await this.EstimateName.getText();
  }

  public async ClickUserSettings(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.UserSettings);

    await this.UserSettings.click();
  }

  public async ClickItemManagerLink(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ItemManagerLink);
    await this.ItemManagerLink.click();
  }

  public async GetUserName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.UserName);

    return await this.UserName.getText();
  }

  public async GetCompanyName(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CompanyName);

    return await this.CompanyName.getText();
  }

  public async ClickSignOutButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SignOutButton);

    await this.SignOutButton.click();
    await browser.sleep(5000);
  }

  public async ClickSignOutPopupButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SignOutPopupButton);

    await this.SignOutPopupButton.click();
    await browser.sleep(5000);
  }

  public async ClickMenuOnTakeoffScreenButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.MenuOnTakeoffScreenButton);

    await this.MenuOnTakeoffScreenButton.click();
  }

  public async ClickCloseoutLinkOnMenuOnTakeoffScreen(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CloseoutLinkOnMenuOnTakeoffScreen);

    await this.CloseoutLinkOnMenuOnTakeoffScreen.click();
  }

  public async IsUserSettingsDisplayed(): Promise<boolean> {
    return await this.UserSettings.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
} // end HeaderPage
