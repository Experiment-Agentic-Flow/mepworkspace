import { browser } from 'protractor/built';
import { CustomersPage } from '../page-models/customers.page';

export class CustomerHelper {
  constructor() {
    this.CustomersPage = new CustomersPage();
  }

  CustomersPage = new CustomersPage();

  public async ChooseYourCompany(company) {

    await this.CustomersPage.selectCompany(company);
    await browser.sleep(3000);
    await this.CustomersPage.clickContinueButton();
    await browser.sleep(5000);
  };
  
} // end CustomerHelper