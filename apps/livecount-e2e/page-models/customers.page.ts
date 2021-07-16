import { by, element } from 'protractor/built';
import { EventHandler } from '../handlers/event-handler';

export class CustomersPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  //element locators
  allCompanies = element.all(by.css('[class="ng-option-label"]'));
  continueButton = element(by.id('company-submit'));
  customerDropdownArrow = element(by.css('[class="ng-arrow-wrapper"]'));

  public async clickContinueButton() {
    await this.EventHandler.Click(this.continueButton);
  }

  public async selectCompany(company) {
    await this.EventHandler.Click(this.customerDropdownArrow);
    await this.allCompanies.filter(async dropDownListItem => {
      const customerNameInTheList = await dropDownListItem.getText();
      return customerNameInTheList === company;
    })
      .first()
      .click();
  }
} // end CustomersPage