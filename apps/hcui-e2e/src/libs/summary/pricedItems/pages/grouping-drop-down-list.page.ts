import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../../common/utils/browser-wait-helper.util';
import { PricedItemsGridColumns } from './priced-items.page';

export class GroupingDropDownList {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));
    groupPicker = this.pricedItemsGrid.element(by.css('dx-drop-down-box[id="group-picker"]'));
    dropDownList = browser.element(by.className('dx-overlay-wrapper dx-dropdowneditor-overlay dx-popup-wrapper')).element(by.css('dx-list[itemtemplate="listItem"]'))
    allGrouptemsInTheList = this.dropDownList.all(by.css('div[data-test^="group-item:"]'));

    async groupByColumn(column: PricedItemsGridColumns) {
        await this.groupPicker.click();
        await this.dropDownList.element(by.css('div[data-test="group-item:'+column+'"]')).click();
    }

    async ungroupByColumn(column: PricedItemsGridColumns) {
        await this.groupPicker.click();
        await this.dropDownList.element(by.css('div[data-test="group-item:'+column+'"]')).click();
    }

    async displayDropDownList() {
        await this.groupPicker.click();
        await browserWaitUntilVisibilityOf(this.dropDownList, 5000);
    }
}