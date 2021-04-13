import { element, by, browser } from 'protractor';

export class ContactsPage {
  //Locators for elements in 'Contacts' and 'Create New Contact' Screens
  createNewButton = element(by.id('openSliderPanel'));
  labelHeaderName = element.all(by.css('.dx-datagrid-text-content')).get(1);
  labelHeaderEmail = element.all(by.css('.dx-datagrid-text-content')).get(2);
  labelHeaderCompany = element.all(by.css('.dx-datagrid-text-content')).get(3);
  pageTitle = element(by.id('contacts-title'));
  tableContacts = element.all(by.className('dx-datagrid-table dx-datagrid-table-fixed'));
  rowContacts = element.all(by.css('.dx-datagrid-table .dx-row.dx-data-row'));
  contactsName = this.rowContacts.all(by.tagName('td')).get(1);

  //Method to click on Create New button
  async clickCreateNewButton(): Promise<void> {
    await this.createNewButton.click();
    browser.sleep(5000);
  }

  //Methods to check elements are displayed
  async isContactsTitleDisplayed(): Promise<boolean> {
    return await this.pageTitle.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isButtonCreateNewDisplayed(): Promise<boolean> {
    return await this.createNewButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isTableContactsDisplayed(): Promise<boolean> {
    return await this.tableContacts.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isHeaderNameDisplayed(): Promise<boolean> {
    return await this.labelHeaderName.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isHeaderEmailDisplayed(): Promise<boolean> {
    return await this.labelHeaderEmail.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isHeaderCompanyDisplayed(): Promise<boolean> {
    return await this.labelHeaderCompany.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  //Methods to check texts are correct
  async getContactsTitleText(): Promise<string> {
    return await this.pageTitle.getText();
  }
  async getButtonCreateNewText(): Promise<string> {
    return await this.createNewButton.getText();
  }
  async getHeaderNameText(): Promise<string> {
    return await this.labelHeaderName.getText();
  }
  async getHeaderEmailText(): Promise<string> {
    return await this.labelHeaderEmail.getText();
  }
  async getHeaderCompanyText(): Promise<string> {
    return await this.labelHeaderCompany.getText();
  }
}
