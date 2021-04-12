import { browser, by, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { SummaryGridColumns } from './summary-grid.columns';
import { SummaryPage } from './summary.page';

export class AddGroupingContainerPage {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));
    addGroupingSelectorInputBox = browser.element(by.id('addGroupingSelector'));
    groupingList = browser.element(by.id('groupingList'));
    getAllGroupByColumnElementsInDropDownList(): ElementArrayFinder {
        return browser.element(by.css('div[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).element(by.css('div[class="dx-popup-content"]')).all(by.css('div[class^="dx-item dx-list-item"]'));
    };

    async clickAddGroupingSelectorInputBox(): Promise<void> {
        await this.addGroupingSelectorInputBox.click();
    }


    async groupByColumn(column: SummaryGridColumns, clickFreeSpaceRow: boolean = true) {
        const summaryPage = new SummaryPage();

        const groupingSelectorInputBoxDisplayed = await this.isAddGroupingSelectorInputBoxDisplayed();

        if(groupingSelectorInputBoxDisplayed === false){
            await summaryPage.clickItemsGroupingButton();
        }
        
        await this.clickAddGroupingSelectorInputBox();

        await this.filterAndSelectRequiredGroupOption(column);

        if(clickFreeSpaceRow === true){
            await summaryPage.grid.clickFreespaceRow();   
        }
    }

    async filterAndSelectRequiredGroupOption(column: SummaryGridColumns): Promise<void> {
        const requiredColumn = await this.getAllGroupByColumnElementsInDropDownList().filter(async (group) => {
            const groupValue = await group.getText();
            if (column === SummaryGridCommonColumns.Drawing) {
                return groupValue.replace(' ', '').toLowerCase() === 'drawing';
            } else {
                return groupValue.replace(' ', '').toLowerCase() === column.toLowerCase();
            }
        }).first();
        await requiredColumn.click();
    }

    async isAddGroupingSelectorInputBoxDisplayed(): Promise<boolean> {
        return await this.addGroupingSelectorInputBox.isDisplayed().then(()=>{
            return true;
        }, ()=>{
            return false;
        })
    }

  
}