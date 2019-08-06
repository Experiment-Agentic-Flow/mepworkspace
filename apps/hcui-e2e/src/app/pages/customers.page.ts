import { browser, by } from 'protractor';

export class CustomersPage {
    static pageUrl = browser.baseUrl + '/customers';
    selectCustomersBox = browser.element(by.css('dx-select-box[class^="dx-selectbox"]'));
    selectCustomerDropDownListItems = browser.element(by.css('div[class="dx-scrollable-container"]')).all(by.css('div[class^="dx-item dx-list-item"]'));

    async selectCustomer(customerName){
        await this.selectCustomersBox.click();
        await this.selectCustomerDropDownListItems.filter((dropDownListItem) => {
            return dropDownListItem.getText().then((customerNameInTheList) => {
                return customerNameInTheList === customerName;
            })
        }).first().click();
    }
}