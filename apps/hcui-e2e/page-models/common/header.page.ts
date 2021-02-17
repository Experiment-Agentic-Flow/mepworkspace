import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export class HeaderPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  CloseoutLinkOnMenuOnTakeoffScreen = element(by.css('[data-test="closeout-link"]'));
  CompanyName = element(by.css('[class="company-name"]'));
  EstimateName = element(by.css('[data-test="selected-estimate-name"]'));
  ItemManagerLink = element(by.id('itemManagerMenuLink'));
  MenuOnTakeoffScreenButton = element(by.id('verticalMenuOpen'));
  SignOutButton = element(by.id('settingsLogout'));
  SignOutPopupButton = element(by.css('[aria-label="Sign Out"]'));
  UserName = element(by.css('[class="user-name"]'));
  UserSettings = element(by.id('settings-cog'));
  ContantactsLink = element(by.id('contactsMenuLink'));
  SitesLink = element(by.id('sitesMenuLink'));
  settingsCog = element(by.id('settings-cog'));
  companySettingsMenu = element(by.id('companySettingsMenuLink'));

  async clickCompanySettingsMenu(): Promise<void> {
    await new BrowserWaitHelper().BrowserWaitForElementToBeClickable(this.settingsCog, 10000);
    await this.EventHandler.Click(this.settingsCog);
    await this.EventHandler.Click(this.companySettingsMenu);
  }
  public async GetEstimateName() {
    await this.EventHandler.GetElementText(this.EstimateName);
  }

  public async ClickUserSettings() {
    await this.EventHandler.Click(this.UserSettings);
  }

  public async ClickItemManagerLink() {
    await this.EventHandler.Click(this.ItemManagerLink);
  }

  public async GetUserName() {
    await this.EventHandler.GetElementText(this.UserName);
  }

  public async GetCompanyName() {
    await this.EventHandler.GetElementText(this.CompanyName);
  }

  public async ClickSignOutButton() {
    await this.EventHandler.Click(this.SignOutButton);
    await browser.sleep(5000);
  }

  public async ClickSignOutPopupButton() {
    await this.EventHandler.Click(this.SignOutPopupButton);
    await browser.sleep(5000);
  }

  public async ClickMenuOnTakeoffScreenButton() {
    await this.EventHandler.Click(this.MenuOnTakeoffScreenButton);
  }

  public async ClickCloseoutLinkOnMenuOnTakeoffScreen() {
    await this.EventHandler.Click(this.CloseoutLinkOnMenuOnTakeoffScreen);
  }

  public async IsUserSettingsDisplayed() {
    return await this.UserSettings.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async ClickContactsLink() {
    await this.EventHandler.Click(this.ContantactsLink);
  }

  public async ClickSitesLink() {
    await this.EventHandler.Click(this.SitesLink);
  }

} // end HeaderPage
