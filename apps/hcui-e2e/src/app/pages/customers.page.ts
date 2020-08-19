import { browser, by } from 'protractor';

export class CustomersPage {
    static pageUrl = browser.baseUrl + '/customers';
    selectCustomersBox = browser.element(by.id('company-select-input'));
    selectCustomerDropDownListItems = browser.element(by.css('div[class="ng-dropdown-panel-items scroll-host"]')).all(by.css('div[role="option"]'));
    continueButton = browser.element(by.id('company-submit'));

    async selectCustomer(customerName: string): Promise<void> {
        await browser.waitForAngularEnabled(false);
        await this.selectCustomersBox.click();
        await this.selectCustomerDropDownListItems.filter(async (dropDownListItem) => {
            const customerNameInTheList = await dropDownListItem.getText();
            return customerNameInTheList === customerName;
        }).first().click();
        await this.continueButton.click();
        await browser.waitForAngularEnabled(true);
    }
}