import { browser, by, ElementArrayFinder, ElementFinder } from "protractor";
import { browserWaitUntilElementIsClickable, browserWaitUntilInvisibilityOf } from "../../common/utils/browser-wait-helper.util";
import { NavigationMenuPage } from "../../takeoff-ticksheet/pages/navigation-menu.page";

export class FullscreenTakeoff {
    navigationMenu = new NavigationMenuPage();

    searchIcon = browser.element(by.id('estimateTakeoffSearch'));
    auditTrailIcon = browser.element(by.id('estimateTakeoffAuditTrail'));
    searchInputBox = browser.element(by.id('contentSearchInput'));
    searchButton = browser.element(by.id('btnSearch'));
    busyIndicator = browser.element(by.css('#searchSpinner [data-test="mep-busy-spinner"]'));
    itemsTable = browser.element(by.id('takeoffAuditTrailGrid')).element(by.css('[class^="dx-datagrid-headers dx-datagrid-nowrap"]')).element(by.tagName('table')).element(by.tagName('tbody'));
    allRowsInAuditTrailGrid = this.itemsTable.all(by.css('tr[class^="dx-row dx-column-lines dx-header-row"]'));
    deleteButton = browser.element(by.id('delete-selected-row'));
    rowInTheGrid = browser.element.all(by.css('tr[class^="dx-row dx-data-row dx-column-lines"]'));
    rowFilters = browser.element.all(by.css('tr[class^="dx-row dx-column-lines dx-datagrid-filter-row"]'));
    columnFilters = this.rowFilters.all(by.tagName('td')).get(0).element(by.css('[class^="dx-texteditor-input-container"]')).element(by.tagName('input'));
    noDataString = browser.element(by.css('[class^="dx-datagrid-nodata"]'));

    async searchIconDisplayed(): Promise<boolean> {
        return await this.searchIcon.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async auditTrailIconDisplayed(): Promise<boolean> {
        return await this.auditTrailIcon.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickSearchIcon(): Promise<void> {
        const openSearch = await this.searchIconDisplayed();
        if (openSearch === false) { } else {
            await browserWaitUntilElementIsClickable(this.searchIcon, 120000);
            await this.searchIcon.click();
        }
    }

    async enterSearchText(searchString: string): Promise<void> {
        await this.searchInputBox.click();
        await this.searchInputBox.clear();
        await this.searchInputBox.sendKeys(searchString);
    }

    async clickOnSearchButton(): Promise<void> {
        await this.searchButton.click();
    }

    async clickAuditTrailIcon(): Promise<void> {
        const openAuditTrail = await this.auditTrailIconDisplayed();
        if (openAuditTrail === false) { } else {
            await browserWaitUntilElementIsClickable(this.auditTrailIcon, 120000);
            await this.auditTrailIcon.click();
        }
    }

    async getSearchInputText(): Promise<string> {
        return await this.searchInputBox.getAttribute('value');
    }

    getRowInAuditTrailGrid(rowNumber: number): ElementFinder {
        return this.allRowsInAuditTrailGrid.get(rowNumber);
    }

    getAllColumnsInADataRow(rowNumber: number): ElementArrayFinder {
        return this.getRowInAuditTrailGrid(rowNumber).all(by.tagName("td"));
    }

    async getAllValuesForATakeoffItem(rowNumber: number = 0): Promise<string[]> {
        const allColumnValues: string[] = [];
        const allColumns = await this.getAllColumnsInADataRow(rowNumber);
        for (let columnIndex = 0; columnIndex <= allColumns.length - 1; columnIndex++) {
            const columnValue = await allColumns[columnIndex].getText();
            allColumnValues.push(columnValue);
        }
        return allColumnValues;
    }

    getAllDataRowsInGrid(): ElementArrayFinder {
        return this.rowInTheGrid;
    }

    getRequiredRow(rowNumber: number): ElementFinder {
        const rowIndex = rowNumber - 1;
        return this.getAllDataRowsInGrid().get(rowIndex);
    }

    async selectRow(rowNumber: number): Promise<void> {
        await this.getRequiredRow(rowNumber).click();
    }

    async selectRowInAuditTrailGrid(selectRowNumber: number): Promise<void> {
        await this.selectRow(selectRowNumber);
    }

    async deleteButtonDisplayed(): Promise<boolean> {
        return await this.deleteButton.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickDeleteButton(): Promise<void> {
        const deleteButton = await this.deleteButtonDisplayed();
        if (deleteButton === false) { } else {
            await browserWaitUntilElementIsClickable(this.deleteButton, 120000);
            await this.deleteButton.click();
        }
        await browserWaitUntilInvisibilityOf(this.deleteButton, 1500);
    }

    async selectCellAndEnterText(searchString: string): Promise<void> {
        await this.columnFilters.click();
        await this.columnFilters.sendKeys(searchString);
        await browser.sleep(5000);
    }

    async noDataMessage(): Promise<Boolean> {
        return await this.noDataString.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

}