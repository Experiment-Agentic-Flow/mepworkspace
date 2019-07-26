import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { PricedItemsGridColumns } from './priced-items.page';

export class GroupingDropDownList {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));

    getGroupSelectBox(groupLevel: number): ElementFinder { return this.pricedItemsGrid.element(by.css('[id="group-select-' + groupLevel + '"]')) };
    getClearGroupIcon(groupLevel: number): ElementFinder { return this.pricedItemsGrid.element(by.css('[id="group-clear-' + groupLevel + '"]')) };
    getAllGroupByColumnElementsInDropDownList(groupLevel: number): ElementArrayFinder {
        this.getGroupSelectBox(groupLevel).click();
        return this.getGroupSelectBox(groupLevel).all(by.css('div[class^="ng-option"]'));
    };

    async getNumberOfGroupByColumnsInDropDownList(groupLevel: number) {
        const noOfAllGroupByColumns = await this.getAllGroupByColumnElementsInDropDownList(groupLevel).count();
        return noOfAllGroupByColumns - 1;
    }

    async groupByColumn(column: PricedItemsGridColumns, groupLevel: number) {
        
        await this.getAllGroupByColumnElementsInDropDownList(groupLevel).filter((group) => {
            return group.getText().then((groupValue) => {
                if(column === PricedItemsGridColumns.Drawing){
                    return groupValue.replace(' ', '').toLowerCase() === 'drawing';
                }else{
                    return groupValue.replace(' ', '').toLowerCase() === column.toLowerCase();
                }                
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