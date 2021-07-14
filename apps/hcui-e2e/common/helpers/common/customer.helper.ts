import { browser } from 'protractor/built';
import { CustomersPage } from '../../../page-models/customers/customers.page';

export class CustomerHelper {
  constructor() {
    this.CustomersPage = new CustomersPage();
  }

  CustomersPage = new CustomersPage();
  public async ChooseYourCompany(company) {
    await browser.sleep(3000);
    await this.CustomersPage.SelectCompany(company);
    await browser.sleep(3000);
    await this.CustomersPage.ClickContinueButton();
    await browser.sleep(10000);
  }
} // end CustomerHelper
