import { by, browser, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class HeaderPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  //element locators
  UserSettingsButton = element(by.id('userSettings'));
  CompanyName = element(by.css('[class="company-name"]'));
  UserName = element(by.css('[class="user-name"]'));

  public async ClickUserSettingsButton() {
    await this.EventHandler.Click(this.UserSettingsButton);
  }

  public async GetUserName() {
    return await this.EventHandler.GetElementText(this.UserName);
  }

  public async GetCompanyName() {
    return await this.EventHandler.GetElementText(this.CompanyName);
  }

} // end HeaderPage
