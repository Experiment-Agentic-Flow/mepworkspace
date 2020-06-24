import { browser, by } from 'protractor';

export class CustomersPage {
    static pageUrl = browser.baseUrl + '/customers';
    selectCustomersBox = browser.element(by.css('dx-select-box[class^="dx-validator"]'));
    selectCustomerDropDownListItems = browser.element(by.css('div[class="dx-scrollable-container"]')).all(by.css('div[class^="dx-item dx-list-item"]'));

    async selectCustomer(customerName: string): Promise<void> {
        await this.selectCustomersBox.click();
        await this.selectCustomerDropDownListItems.filter(async (dropDownListItem) => {
            const customerNameInTheList = await dropDownListItem.getText();
            return customerNameInTheList === customerName;
        }).first().click();
    }
}