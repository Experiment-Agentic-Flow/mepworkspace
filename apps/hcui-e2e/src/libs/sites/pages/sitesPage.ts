import { element, by } from 'protractor';

export class SitesPage {
  //Locators for elements in 'Sites' and 'Create New Site' Screens
  createNewButton = element(by.id('createNewSite'));
  labelHeaderName = element.all(by.css('.dx-datagrid-text-content')).get(1);
  labelHeaderAddress = element.all(by.css('.dx-datagrid-text-content')).get(2);
  pageTitle = element(by.id('sites-title'));
  tableSites = element.all(by.className('dx-datagrid-table dx-datagrid-table-fixed'));
  rowSites = element.all(by.css('.dx-datagrid-table .dx-row.dx-data-row'));
  sitesName = this.rowSites.all(by.tagName('td')).get(0);

  //Method to click on Create New button
  async clickCreateNewButton(): Promise<void> {
    await this.createNewButton.click();
  }

  //Methods to check elements are displayed
  async isSitesTitleDisplayed(): Promise<boolean> {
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
  async isTableSitesDisplayed(): Promise<boolean> {
    return await this.tableSites.isDisplayed().then(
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
  async isHeaderAddressDisplayed(): Promise<boolean> {
    return await this.labelHeaderAddress.isDisplayed().then(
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
    return await this.labelHeaderAddress.getText();
  }
}
