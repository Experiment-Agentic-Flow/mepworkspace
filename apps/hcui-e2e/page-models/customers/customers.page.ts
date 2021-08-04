import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';

export class CustomersPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  AllCompanies = element.all(by.css('[class="ng-option-label"]'));
  CompanyTitle =  element(by.id('company-title'));
  ContinueButton = element(by.id('company-submit'));
  CustomerDropdownArrow = element(by.id('company-select-input'));
  

  public async ClickContinueButton() {
    await this.EventHandler.Click(this.ContinueButton);
  }

  public async SelectCompany(company) {
    await this.EventHandler.Click(this.CustomerDropdownArrow);
    await this.AllCompanies.filter(async dropDownListItem => {
      const customerNameInTheList = await dropDownListItem.getText();
      return customerNameInTheList === company;
    })
      .first()
      .click();
  }

  public async IsCompanyTitleDisplayed() {
    return await this.EventHandler.isElementDisplayed(this.CompanyTitle);
  }
} // end CustomersPage
