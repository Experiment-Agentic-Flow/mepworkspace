import { browser, by } from 'protractor';
import { browserWaitUntilElementIsClickable } from 'common_e2e_files/utils/browser-wait-helper.util';

export class CustomersPage {
    static pageUrl = browser.baseUrl + '/customers';
    selectCustomersBox = browser.element(by.id('company-select-input'));
    selectCustomerDropDownListItems = this.selectCustomersBox.element(by.tagName('ng-dropdown-panel')).all(by.css('div[class^="ng-option"]'));
    continueButton = browser.element(by.id('company-submit'));

    async clickContinueButton(): Promise<void> {
        await this.continueButton.click();
    }

    async selectCustomer(customerName: string): Promise<void> {
        await this.selectCustomersBox.click();
        await this.selectCustomerDropDownListItems.filter(async (dropDownListItem) => {
            const customerNameInTheList = await dropDownListItem.getText();
            return customerNameInTheList === customerName;
        }).first().click();

        await this.clickContinueButton();
    }
}