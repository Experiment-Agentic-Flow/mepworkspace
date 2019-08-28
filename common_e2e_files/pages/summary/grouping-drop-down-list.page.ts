import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../../common_e2e_files/utils/browser-wait-helper.util';
import { PricedItemsGridColumns } from './priced-items.page';

export class GroupingDropDownList {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));
    groupPicker = this.pricedItemsGrid.element(by.id('group-picker'));
    allGrouptemsInTheList = browser.element.all(by.css('div[data-test^="group-item:"]'));

    async groupByColumn(column: PricedItemsGridColumns) {
        await this.groupPicker.click();
        await browser.element(by.css('[data-test="group-item:'+column+'"]')).click();
    }

    async ungroupByColumn(column: PricedItemsGridColumns) {
        await this.groupPicker.click();
        await browser.element(by.css('[data-test="group-item:'+column+'"]')).click();
    }

    async displayDropDownList() {
        await this.groupPicker.click();
        await browserWaitUntilVisibilityOf(browser.element(by.css('[data-test="group-item:Drawing"]')), 5000);
    }
}