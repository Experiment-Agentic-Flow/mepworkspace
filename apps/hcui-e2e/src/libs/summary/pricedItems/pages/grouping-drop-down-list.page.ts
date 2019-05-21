import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../../common/utils/browser-wait-helper.util';
import { PricedItemsGridColumns } from './priced-items.page';

export class GroupingDropDownList {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));
    groupPicker = this.pricedItemsGrid.element(by.id('group-picker'));
    allGrouptemsInTheList = browser.element.all(by.css('div[data-test^="group-item:"]'));

    async groupByColumn(column: PricedItemsGridColumns) {
        await this.displayGroupPickerDropDownList();
        await browser.element(by.css('[data-test="group-item:' + column + '"]')).click();
        await this.closeGroupPickerDropDownList();
    }

    async ungroupByColumn(column: PricedItemsGridColumns) {
        await this.groupPicker.click();
        await browser.element(by.css('[data-test="group-item:' + column + '"]')).click();
    }

    async displayGroupPickerDropDownList() {
        await this.groupPicker.click();
    }

    async closeGroupPickerDropDownList() {
        await this.groupPicker.click();
    }

    async verifyNumberOfGroupByColumnsInGroupPickerList(): promise.Promise<number> {
        const noOfGroupItemssInGroupPicker = await this.allGrouptemsInTheList.count();
        return noOfGroupItemssInGroupPicker;
    }

    async verifyGroupByColumnNamesInGroupPickerList(): promise.Promise<string[]> {
        const groupByColumns = [];

        const noOfGroupItemssInGroupPicker = await this.allGrouptemsInTheList.count();

        for(let listIndex = 0; listIndex <= noOfGroupItemssInGroupPicker-1; listIndex++) {
            groupByColumns.push(await this.allGrouptemsInTheList.get(listIndex).getText());
        }

        return Promise.all(groupByColumns);
    }   
}