import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../../common/utils/browser-wait-helper.util';

export enum PricedItemsGridColumns {
    System = "system",
    Material = "material",
    ItemType = "itemType",
    ItemDescription = "itemDescription",
    Size = "size",
    Manufacturer = "manufacturer",
    Vendor = "vendor",
    Quantity = "quantity",
    Price = "price",
    DiscountMultiplier = "discountMultiplier",
    NetPrice = "netPrice",
    PricePer = "pricePer",
    Labor = "laborHours",
    TotalPrice = "totalPrice",
    TotalLabor = "totalLabor",
    Drawing = "drawingName",
    Quote = "quote"
};

export class PricedItemsPage {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));
    pricedItemsHeadersTable = this.pricedItemsGrid.element(by.css('div[class^="dx-datagrid-headers dx-datagrid-nowrap"]'));
    pricedItemsDataTable = this.pricedItemsGrid.element(by.css('div[class^="dx-datagrid-rowsview dx-datagrid-nowrap"]')).element(by.tagName('table')).element(by.tagName("tbody"));
    allRowsInPricedItemsDataTable = this.pricedItemsDataTable.all(by.tagName('tr'));
    gridEditInputBox = browser.element(by.css('div[class^="dx-show-invalid-badge dx-numberbox dx-texteditor"]')).element(by.css('input[class="dx-texteditor-input"]'));
    selectAllCheckbox = this.pricedItemsHeadersTable.element(by.className('dx-checkbox-icon'));
    invalidValueErrorMessage = browser.element(by.css('div[class$=" dx-datagrid-invalid-message"]'));
    exportButton = browser.element(by.id('priced-items-grid-export-button'));
    headerPanel = this.pricedItemsGrid.element(by.className('dx-datagrid-header-panel'));
    allDataRows = this.pricedItemsDataTable.all(by.css('tr[class^="dx-row dx-data-row"]'));
    pricedItemsSearchBox = this.pricedItemsGrid.element(by.css('div[class^="dx-datagrid-search-panel"]')).element(by.css('input[class="dx-texteditor-input"]'));
    searchBoxClearIcon = this.pricedItemsGrid.element(by.css('span[class="dx-icon dx-icon-clear"]'));
    laborTotal = browser.element(by.css('[data-test="total-labor"]'));
    projectTotal = browser.element(by.css('[data-test="total-material"]'));
    applyDiscountMultiplierButton = browser.element(by.id('apply-discount-multiplier'));
    changeDiscountMultiplierPopUpTitle = browser.element(by.className('dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title'));
    discountMultiplierGroup = browser.element(by.id('discountValue'));
    discountMultiplierInputBox = this.discountMultiplierGroup.element(by.css('input[class="dx-texteditor-input"]'));
    cancelButton = browser.element(by.css('button[data-test="cancel-apply-discount"]'))
    changeMultiplierButton = browser.element(by.css('button[data-test="change-multiplier"]'));
    deselectAll = browser.element(by.id('main-content')).element(by.linkText('deselect all'));
    footerMessage = browser.element(by.tagName('mep-apply-discount')).element(by.className("font-weight-bold"));
    freespaceRow = this.pricedItemsDataTable.element(by.css('tr[class^="dx-row dx-freespace-row"]'))
    closeoutLink = browser.element(by.css('[data-test="button-next"]'));

    async getFooterMessage(): Promise<string> {
        return await this.footerMessage.getText();
    }

    async clickDeselectAll(): Promise<void> {
        await this.deselectAll.click();
    }

    async navigateToCloseout(): Promise<void> {
        await this.closeoutLink.click();
    }

    async clickApplyDiscountMultiplierButton(): Promise<void> {
        await this.applyDiscountMultiplierButton.click();
    }

    async getChangeDiscountMultiplierPopTitle(): Promise<string> {
        return await this.changeDiscountMultiplierPopUpTitle.getText()
    }

    async isChangeDiscountMultiplierPopUpDisplayed(): Promise<boolean> {
        return await this.changeDiscountMultiplierPopUpTitle.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isGridCellHighlighted(rowIndex: number): Promise<boolean> {
        const gridCellClass = await this.getGridCell(rowIndex, PricedItemsGridColumns.Price).getAttribute('class');
        if (gridCellClass.includes('info-cell-value'))
            return true;
        else
            return false;
    }

    async getRequiredCellValue(row, column: PricedItemsGridColumns): Promise<string> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.getGridCell(row, column));
        const cellValue = await this.pricedItemsDataTable.all(by.css('[data-test-field="' + column + '"]')).get(row).getText();
        return cellValue;
    }

    getGridCell(rowIndex: number, column: PricedItemsGridColumns): ElementFinder {
        return this.pricedItemsDataTable.all(by.css('[data-test-field="' + column + '"]')).get(rowIndex);
    }
    private getGroupHeaderRow(groupRowValue): ElementFinder {
        return this.pricedItemsDataTable.all(by.css('[data-test-group-value="' + groupRowValue + '"]')).first().element(by.xpath('ancestor::tr'));
    }
    private getFirstGroupHeaderRow(): ElementFinder {
        return this.pricedItemsDataTable.all(by.className("dx-row dx-column-lines dx-group-row")).first();
    }
 

    async getExportButtonText(): Promise<string> {
        return await this.exportButton.getText();
    }

    private getAllGroupHeaderRows(column: PricedItemsGridColumns): ElementArrayFinder {
        return this.pricedItemsDataTable.all(by.css('[data-test-group-header="' + column + '"]'))
    }
    private getAllSelectRowCheckboxes(): ElementArrayFinder { return this.pricedItemsDataTable.all(by.css('div[class^="dx-select-checkbox"]')) }
    private getAllColumnsForRow(rowIndex: number): ElementArrayFinder { return this.allRowsInPricedItemsDataTable.get(rowIndex).all(by.tagName('td')) };

    private getAllCellElementsForColumn(column: PricedItemsGridColumns): ElementArrayFinder {
        return this.pricedItemsDataTable.all(by.css('[data-test-field="' + column + '"]'));
    }

    private getAllColumnsInGroupHeaderRow(requiredHeaderRowText): ElementArrayFinder {
        return this.getGroupHeaderRow(requiredHeaderRowText).all(by.tagName("td"));
    }
    private getGroupToggleArrow(requiredHeaderRowText): ElementFinder {
        return this.getGroupHeaderRow(requiredHeaderRowText)
            .element(by.css('td[class="dx-command-expand dx-datagrid-group-space dx-datagrid-expand dx-selection-disabled"]'));
    }

    async getNumberOfAllGroupHeaderRows(): Promise<number> {
        return await this.pricedItemsDataTable.all(by.className("dx-row dx-column-lines dx-group-row")).count();
    }

    async getProjectTotal(): Promise<string> {
        return await this.projectTotal.getText();
    }

    async getLaborTotal(): Promise<string> {
        return await this.laborTotal.getText();
    }

    async isCorrectTextColorDisplayedForCellValue(rowIndex, column: PricedItemsGridColumns): Promise<boolean> {
        await browser.executeScript("arguments[0].scrollIntoView()", this.getGridCell(rowIndex, column));
        const className = await this.getGridCell(rowIndex, column).getAttribute('class');
        return className.includes('edited-cell-value') ? true : false;
    }

    private async getAllCellValuesForColumn(column: PricedItemsGridColumns): Promise<any[]> {
        const cells = await this.getAllCellElementsForColumn(column);
        const allCellValues = [];
        for (let i = 0; i < cells.length; i++) {
            await browser.executeScript('arguments[0].scrollIntoView()', cells[i]);
            allCellValues.push(await cells[i].getText());
        }

        await browser.executeScript('arguments[0].scrollIntoView()', cells[0])
        return allCellValues;
    }

    async getCellValueForRows(column: PricedItemsGridColumns, ...rowIndexes): Promise<any[]> {
        const allCellValues = await this.getAllCellValuesForColumn(column);
        const cellValuesForRows = await rowIndexes.map((rowIndex) => allCellValues[rowIndex]);
        return cellValuesForRows;
    }

    private async clearDiscountMultiplierInputBoxUsingBackspace(): Promise<void> {
        const existingText = await this.getTextDisplayedInDiscountMultiplierInputBox();
        for (let i = 0; i < existingText.length; i++) {
            await this.discountMultiplierInputBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async getTextDisplayedInDiscountMultiplierInputBox(): Promise<string> {
        return await this.discountMultiplierInputBox.getAttribute('value');
    }

    async enterTextInSearchBox(text: string): Promise<void> {
        await this.pricedItemsSearchBox.click();
        await this.pricedItemsSearchBox.sendKeys(text);
    }

    async enterNewDiscountMultiplier(discountValue: number): Promise<void> {
        await this.clearDiscountMultiplierInputBoxUsingBackspace();
        await this.discountMultiplierInputBox.sendKeys(discountValue);
    }

    async cancelChangesToDiscountMultiplier(): Promise<void> {
        await this.cancelButton.click();
    }

    async clickChangeDiscountMultiplierButton(): Promise<void> {
        await this.changeMultiplierButton.click();
    }

    async isApplyDiscountMultiplierButtonDisplayed(): Promise<boolean> {
        return await this.applyDiscountMultiplierButton.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async getTextDisplayedOnApplyDiscountMultiplierButton(): Promise<string> {
        return await this.applyDiscountMultiplierButton.getText();
    }

    async clearTextInSearchBox(): Promise<void> {
        await this.searchBoxClearIcon.click();
    }

    async clearSearchBoxUsingBackspace(): Promise<void> {
        await this.pricedItemsSearchBox.click();
        const existingText = await this.pricedItemsSearchBox.getAttribute('value');
        for (let i = 0; i < existingText.length; i++) {
            await this.pricedItemsSearchBox.sendKeys(protractor.Key.BACK_SPACE);
        }
        await this.pricedItemsSearchBox.sendKeys(protractor.Key.ENTER);
    }

    private async isGroupExpanded(requiredHeaderRowText): Promise<boolean> {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGroupHeaderRow(requiredHeaderRowText));
        return await this.getGroupHeaderRow(requiredHeaderRowText).getAttribute('aria-expanded').then((groupIsExpanded) => {
            return (groupIsExpanded === 'true');
        });
    }

    async getCellValuesForGroupHeaderRow(requiredHeaderRowText): Promise<string[]> {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGroupHeaderRow(requiredHeaderRowText));

        const allColumns = await this.getAllColumnsInGroupHeaderRow(requiredHeaderRowText);
        const columnValues: string[] = [];
        for (let i = 0; i <= allColumns.length - 1; i++) {
            const columnValue = await allColumns[i].getText();
            columnValues.push(columnValue.trim());
        }
        return columnValues;
    }


    async getNumberOfAllDataRows(): Promise<number> {
        const noOfRows = await this.allDataRows.count();
        return noOfRows;
    }

    async collapseGroup(requiredHeaderRowText): Promise<void> {
        const groupExpanded = await this.isGroupExpanded(requiredHeaderRowText);
        if (groupExpanded === true) {
            await this.getGroupToggleArrow(requiredHeaderRowText).click();
        }
    }

    async expandAllGroups(...columns): Promise<void> {
        for (let colIndex = 0; colIndex <= columns.length - 1; colIndex++) {
            const allGroupHeaders = await this.getAllGroupHeadersGroupedByColumn(columns[colIndex]);
            for (let groupRowIndex = 0; groupRowIndex < allGroupHeaders.length; groupRowIndex++) {
                await this.getGroupToggleArrow(allGroupHeaders[groupRowIndex]).click();
            }
        }
    }

    async expandGroups(...requiredHeaderRowText): Promise<void> {
        for (let headerRowTextIndex = 0; headerRowTextIndex <= requiredHeaderRowText.length - 1; headerRowTextIndex++) {
            await this.getGroupToggleArrow(requiredHeaderRowText[headerRowTextIndex]).click();
        }
    }

    async collapseGroups(...requiredHeaderRowText): Promise<void> {
        for (let headerRowTextIndex = 0; headerRowTextIndex <= requiredHeaderRowText.length - 1; headerRowTextIndex++) {
            await this.getGroupToggleArrow(requiredHeaderRowText[headerRowTextIndex]).click();
        }
    }

    async expandGroup(requiredHeaderRowText): Promise<void> {
        const groupExpanded = await this.isGroupExpanded(requiredHeaderRowText);
        if (groupExpanded === false) {
            await this.getGroupToggleArrow(requiredHeaderRowText).click();
        }
    }

    private async getNumberOfGroupHeaderRowsGroupedByColumn(column: PricedItemsGridColumns): Promise<number> {
        const noOfGroupHeaderRows = await this.pricedItemsDataTable.all(by.css('[data-test-group-header="' + column + '"]')).count();
        return noOfGroupHeaderRows;
    }

    async getAllGroupHeadersGroupedByColumn(groupedByColumn: PricedItemsGridColumns): Promise<string[]> {
        const noOfGroupRows = await this.getNumberOfGroupHeaderRowsGroupedByColumn(groupedByColumn);
        const allGroupHeaders: string[] = [];
        for (let i = 0; i < noOfGroupRows; i++) {
            const groupHeader = await this.getAllGroupHeaderRows(groupedByColumn).get(i).getAttribute('data-test-group-value');
            allGroupHeaders.push(groupHeader.trim());
        }
        return allGroupHeaders;
    }

    async selectAllRows(): Promise<void> {
        await this.selectAllCheckbox.click();
    }

    async unselectAllRows(): Promise<void> {
        await this.selectAllCheckbox.click();
    }

    async clickExportButton(): Promise<void> {
        await this.exportButton.click();
    }

    async getErrorMessageText(): Promise<string> {
        return await this.invalidValueErrorMessage.getText();
    }

    async isInvalidValueErrorMessageDisplayed(): Promise<boolean> {
        return await this.invalidValueErrorMessage.isPresent();
    }

    async clearGridUsingBackspace(rowIndex: number, column: PricedItemsGridColumns): Promise<void> {
        const existingText = await this.getRequiredCellValue(rowIndex, column);
        await this.getGridCell(rowIndex, column).click();
        await browserWaitUntilVisibilityOf(this.gridEditInputBox, 10000);
        for (let i = 0; i < existingText.length; i++) {
            await this.gridEditInputBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    async isSelectRowCheckboxSelected(): Promise<any[]> {
        const allCheckboxes = await this.getAllSelectRowCheckboxes();
        const allSelectRowCheckboxes = [];
        for (let i = 0; i < allCheckboxes.length; i++) {
            const isDisplayed = await allCheckboxes[i].element(by.tagName('input')).getAttribute('value');
            allSelectRowCheckboxes.push(isDisplayed === 'true' ? true : false);
        }
        return allSelectRowCheckboxes;
    }

    async selectRows(...rowIndexes): Promise<void> {
        for (let i = 0; i < rowIndexes.length; i++) {
            const allCheckboxes = await this.getAllSelectRowCheckboxes();
            await browser.executeScript('arguments[0].scrollIntoView()', allCheckboxes[rowIndexes[i]]);
            await allCheckboxes[rowIndexes[i]].click();
        }

        const noOfGroupHeaderRows = await this.getNumberOfAllGroupHeaderRows();

        if (noOfGroupHeaderRows > 0) {
            await browser.executeScript('arguments[0].scrollIntoView()', this.getFirstGroupHeaderRow());
        }
        else {
            await browser.executeScript('arguments[0].scrollIntoView()', this.headerPanel);
        }
    }

    async unselectRows(...rowIndexes): Promise<void> {
        for (let i = 0; i <= rowIndexes.length - 1; i++) {
            const allCheckboxes = await this.getAllSelectRowCheckboxes();
            await allCheckboxes[i].click();
        }
    }

    async getNumberOfDisplayedRowsInDataTable(): Promise<number> {
        const numberOfAllRows = await this.allRowsInPricedItemsDataTable.count();
        let numberOfDisplayedRows = 0;
        const numberOfDisplayedRowsArray = [];
        for (let i = 0; i < numberOfAllRows; i++) {
            await browser.executeScript('arguments[0].scrollIntoView()', this.allRowsInPricedItemsDataTable.get(i));
            const noOfDisplayedRows = await this.allRowsInPricedItemsDataTable.get(i).isDisplayed().then(() => {
                return numberOfDisplayedRows++;
            }, () => {
                return numberOfDisplayedRows = numberOfDisplayedRows
            });
            numberOfDisplayedRowsArray.push(noOfDisplayedRows);
        }
        return numberOfDisplayedRowsArray.pop();
    }

    async getAllCellValuesForRow(rowIndex): Promise<any[]> {
        const allCellValues = [];

        const keys = Object.keys(PricedItemsGridColumns);

        for (let i = 0; i <= keys.length - 1; i++) {
            if (keys[i] === 'System' || keys[i] === 'Material') { }
            else {
                const result = await this.pricedItemsHeadersTable.element(by.css('[data-test-header="' + PricedItemsGridColumns[keys[i]] + '"]')).isPresent();
                if (result) {
                    await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowIndex, PricedItemsGridColumns[keys[i]]));
                    const cellValue = await this.getRequiredCellValue(rowIndex, PricedItemsGridColumns[keys[i]]);
                    allCellValues.push(cellValue);
                }
            }
        }
        return allCellValues;
    }

    async enterNewValueInGridCell(rowIndex: number, column: PricedItemsGridColumns, newValue): Promise<void> {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowIndex, column));
        await this.getGridCell(rowIndex, column).click();
        await this.gridEditInputBox.sendKeys(newValue + protractor.Key.ENTER);
        await this.freespaceRow.click();
    }

    async clickFreeSpaceRow(): Promise<void> {
        await this.freespaceRow.click();
    }

    async cancelChangesUsingEscapeKey(rowIndex: number, column: PricedItemsGridColumns): Promise<void> {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowIndex, column));
        //await this.getGridCell(rowIndex, column).click();
        await this.gridEditInputBox.sendKeys(protractor.Key.ESCAPE);
    }

    private async isGridInputBoxDisplayed(): Promise<boolean> {
        return await this.gridEditInputBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isGridCellEditable(rowIndex: number, column: PricedItemsGridColumns) {
        await this.getGridCell(rowIndex, column).click();
        const gridInputBoxDisplayed = await this.isGridInputBoxDisplayed();
        if (gridInputBoxDisplayed === true) {
            await this.clickOutsideOfGridCell();
            return true;
        } else {
            await this.clickOutsideOfGridCell();
            return false;
        }
    }

    async clickOutsideOfGridCell(): Promise<void> {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getAllColumnsForRow(0).get(1));
        const allColumns = await this.getAllColumnsForRow(0);
        await allColumns[1].click();
        await browserWaitUntilInvisibilityOf(this.gridEditInputBox, 1000)
    }
}