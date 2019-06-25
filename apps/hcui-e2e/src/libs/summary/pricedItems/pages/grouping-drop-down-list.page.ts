import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { PricedItemsGridColumns } from './priced-items.page';

export class GroupingDropDownList {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));

    getGroupSelectBox(groupLevel: number): ElementFinder { return this.pricedItemsGrid.element(by.css('select[id="group-select-' + groupLevel + '"]')) };
    getClearGroupIcon(groupLevel: number): ElementFinder { return this.pricedItemsGrid.element(by.css('[id="group-clear-' + groupLevel + '"]')) };
    getAllGroupByColumnElementsInDropDownList(groupLevel: number): ElementArrayFinder { 
        return this.getGroupSelectBox(groupLevel).all(by.tagName('option ')).filter((group) => {
            return group.getAttribute('value').then((groupValue) => {
                return groupValue !== 'undefined';
            })
        })
    };

    async getNumberOfGroupByColumnsInDropDownList(groupLevel: number){
        const noOfAllGroupByColumns = await this.getAllGroupByColumnElementsInDropDownList(groupLevel).count();
        return noOfAllGroupByColumns-1;
    }

    async groupByColumn(column: PricedItemsGridColumns, groupLevel: number) {
        await this.getGroupSelectBox(groupLevel).click();
        await this.getAllGroupByColumnElementsInDropDownList(groupLevel).filter((group) => {
            return group.getAttribute('value').then((groupValue) => {
                return groupValue === column;
            })
        }).first().click();
    }

    async ungroupByColumn(column: PricedItemsGridColumns, groupLevel: number) {
        await this.getClearGroupIcon(groupLevel).click();
    }

    async isGroupSelectBoxDisplayed(groupLevel): promise.Promise<boolean> {
        return this.getGroupSelectBox(groupLevel).isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    async getAllGroupByColumnNamesDisplayedInDropDownList(groupLevel: number): promise.Promise<string[]> {
        const groupByColumns = [];
        const noOfGroupItemssInGroupPicker = await this.getAllGroupByColumnElementsInDropDownList(groupLevel).count();
        
        for (let listIndex = 0; listIndex <= noOfGroupItemssInGroupPicker - 1; listIndex++) {
            groupByColumns.push(await this.getAllGroupByColumnElementsInDropDownList(groupLevel).get(listIndex).getText());
        }
        
        await browser.actions().sendKeys(protractor.Key.ESCAPE).perform();

        return Promise.all(groupByColumns);
    }
}