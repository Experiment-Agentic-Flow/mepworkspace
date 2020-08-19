import { element, by } from 'protractor';

export class ContactsPage {
  //Locators for elements in 'Contacts' and 'Create New Contact' Screens
  btCreateNew = element(by.id('createNewContact'));
  lsHeaderName = element.all(by.css('.dx-datagrid-text-content')).get(1);
  lsHeaderEmail = element.all(by.css('.dx-datagrid-text-content')).get(2);
  lsHeaderCompany = element.all(by.css('.dx-datagrid-text-content')).get(3);
  pageTitle = element(by.id('contacts-title'));
  tbContacts = element.all(by.className('dx-datagrid-table dx-datagrid-table-fixed'));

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
    return await this.btCreateNew.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isTableContactsDisplayed(): Promise<boolean> {
    return await this.btCreateNew.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isHeaderNameDisplayed(): Promise<boolean> {
    return await this.lsHeaderName.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isHeaderEmailDisplayed(): Promise<boolean> {
    return await this.lsHeaderEmail.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }
  async isHeaderCompanyDisplayed(): Promise<boolean> {
    return await this.lsHeaderCompany.isDisplayed().then(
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
    return await this.btCreateNew.getText();
  }
  async getHeaderNameText(): Promise<string> {
    return await this.lsHeaderName.getText();
  }
  async getHeaderEmailText(): Promise<string> {
    return await this.lsHeaderEmail.getText();
  }
  async getHeaderCompanyText(): Promise<string> {
    return await this.lsHeaderCompany.getText();
  }
}
