import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilStalenessOf, browserWaitUntilElementIsClickable } from '../../../common/utils/browser-wait-helper.util';
import { async } from '@angular/core/testing';
import { TicksheetPage } from '../../../ticksheet/pages/ticksheet.page';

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
    Labor = "laborHours",
    TotalPrice = "totalPrice",
    TotalLabor = "totalLabor",
    Drawing = "drawingName",
    Quote = "quote"
};

export class PricedItemsPage {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));
    pricedItemsHeadersTable = this.pricedItemsGrid.element(by.css('div[class^="dx-datagrid-headers dx-datagrid-nowrap"]'));
    allColumnsInPricedItemsGrid = this.pricedItemsHeadersTable.all(by.tagName('td'));
    allRowsInPricedItemsHeadersTable = this.pricedItemsHeadersTable.all(by.tagName('tr'));
    pricedItemsDataTable = this.pricedItemsGrid.element(by.css('div[class^="dx-datagrid-rowsview dx-datagrid-nowrap"]')).element(by.tagName('table')).element(by.tagName("tbody"));
    allRowsInPricedItemsDataTable = this.pricedItemsDataTable.all(by.tagName('tr'));
    allDataRowsInPricedItemsDataTable = this.pricedItemsDataTable.all(by.css('tr[class^="dx-row dx-data-row"]'));
    gridEditInputBox = browser.element(by.css('div[class^="dx-numberbox dx-texteditor"]')).element(by.css('input[class="dx-texteditor-input"]'));
    selectAllCheckbox = this.pricedItemsHeadersTable.element(by.className('dx-checkbox-icon'));
    cancelChangesIcon = browser.element(by.css('div[title="Cancel changes"]'));
    invalidValueErrorMessage = browser.element(by.css('div[class^="dx-invalid-message"]'));
    allMaterialImages = browser.element.all(by.css('div[data-test-field="material"] > img'));
    exportButton = browser.element(by.id('priced-items-grid-export-button'));
    subMenu = browser.element(by.css('div[class="dx-submenu"]'));
    exportAllDataMenu = this.subMenu.element(by.cssContainingText('span.dx-menu-item-text', 'Export all data'));
    exportSelectedRowsMenu = this.subMenu.element(by.cssContainingText('span.dx-menu-item-text', 'Export selected rows'));
    headerPanel = this.pricedItemsGrid.element(by.className('dx-datagrid-header-panel'));
    groupPanel = this.pricedItemsGrid.element(by.className('dx-datagrid-group-panel'));
    allDataRows = this.pricedItemsDataTable.all(by.css('tr[class^="dx-row dx-data-row"]'));
    ungroupMenuPopup = browser.element(by.className('dx-submenu'));
    ungroupSubMenu = browser.element(by.cssContainingText('span.dx-menu-item-text', 'Ungroup'));
    ungroupAllSubMenu = browser.element(by.cssContainingText('span.dx-menu-item-text', 'Ungroup All'));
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
    discountMultiplierValidationSummary = this.discountMultiplierGroup.element(by.css('div[class="dx-item dx-validationsummary-item"]'));
    deselectAll = browser.element(by.id('main-content')).element(by.linkText('deselect all'));
    footerMessage = browser.element(by.tagName('mep-apply-discount')).element(by.className("font-weight-bold"));
    backLink = browser.element(by.css('[data-test="back-takeoff"]'));
    closeoutLink = browser.element(by.css('[data-test="button-next"]'));

    async navigateToTicksheet(): Promise<void> {
        const ticksheetPage = new TicksheetPage();

        await browser.get(browser.baseUrl + '/ticksheet');
        await browserWaitUntilElementIsClickable(ticksheetPage.startTakeoffButton, 120000);
    }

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


    async isGroupCollapsed(requiredHeaderRowText) {
        const groupIsCollapsed = await this.getGroupToggleArrow(requiredHeaderRowText).element(by.className('dx-datagrid-group-closed')).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
        return groupIsCollapsed;
    }

    async isGridCellHighlighted(rowIndex: number) {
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
    getGroupHeaderRow(groupRowValue): ElementFinder {
        return this.pricedItemsDataTable.all(by.css('[data-test-group-value="' + groupRowValue + '"]')).first().element(by.xpath('ancestor::tr'));
    }
    getFirstGroupHeaderRow(): ElementFinder {
        return this.pricedItemsDataTable.all(by.className("dx-row dx-column-lines dx-group-row")).first();
    }
    getNumberOfAllGroupHeaderRows() {
        return this.pricedItemsDataTable.all(by.className("dx-row dx-column-lines dx-group-row")).count();
    }

    isColumnDisplayed(column: PricedItemsGridColumns) {
        return this.getColumnHeaderCell(column).isPresent().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async getExportButtonText(): Promise<string> {
        return await this.exportButton.getText();
    }

    private getAllGroupedByColumnsInHeaderPanel(): ElementArrayFinder { return this.groupPanel.all(by.css('div[class="dx-group-panel-item dx-datagrid-action dx-datagrid-drag-action"]')) }
    private getColumnHeaderCell(column: PricedItemsGridColumns): ElementFinder { return this.pricedItemsHeadersTable.all(by.css('[data-test-header="' + column + '"]')).first() };
    private getAllGroupHeaderRows(column: PricedItemsGridColumns): ElementArrayFinder {
        return this.pricedItemsDataTable.all(by.css('[data-test-group-header="' + column + '"]'))
    }
    private getAllSelectRowCheckboxes(): ElementArrayFinder { return this.pricedItemsDataTable.all(by.css('div[class^="dx-select-checkbox"]')) }
    getAllColumnsForRow(rowIndex: number): ElementArrayFinder { return this.allRowsInPricedItemsDataTable.get(rowIndex).all(by.tagName('td')) };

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

    private getColumnInGroupPanel(column: PricedItemsGridColumns): ElementFinder {
        return this.getAllGroupedByColumnsInHeaderPanel().filter((columnInHeaderPanel) => {
            return columnInHeaderPanel.getText().then((columnName) => {
                const columnNameInLowerCaseWithoutSpaces = columnName.toLowerCase().replace(/ +/g, "");
                return column.toLowerCase() === columnNameInLowerCaseWithoutSpaces;
            })
        }).first();
    }

    async sortByColumn(column: PricedItemsGridColumns) {
        const numberOfColumns = await this.getNumberOfColumnsInGrid();
        for (let i = 0; i <= numberOfColumns - 1; i++) {
            const columnName = await this.allColumnsInPricedItemsGrid.get(i).getText();
            if (columnName.toLowerCase().replace(/ +/g, "") === column.toLowerCase()) {
                await this.allColumnsInPricedItemsGrid.get(i).click();
            }

        }
    }

    async getProjectTotal() {
        return await this.projectTotal.getText();
    }

    async getLaborTotal() {
        return await this.laborTotal.getText();
    }

    async isCorrectTextColorDisplayedForCellValue(rowIndex, column: PricedItemsGridColumns) {
        await browser.executeScript("arguments[0].scrollIntoView()", this.getGridCell(rowIndex, column));
        const className = await this.getGridCell(rowIndex, column).getAttribute('class');
        return className.includes('edited-cell-value') ? true : false;
    }

    async getAllCellValuesForColumn(column: PricedItemsGridColumns) {
        const cells = await this.getAllCellElementsForColumn(column);
        const allCellValues = [];
        for (let i = 0; i < cells.length; i++) {
            await browser.executeScript('arguments[0].scrollIntoView()', cells[i]);
            allCellValues.push(await cells[i].getText());
        }

        await browser.executeScript('arguments[0].scrollIntoView()', cells[0])
        return allCellValues;
    }

    async getCellValueForRows(column: PricedItemsGridColumns, ...rowIndexes) {
        const allCellValues = await this.getAllCellValuesForColumn(column);
        const cellValuesForRows = await rowIndexes.map((rowIndex) => allCellValues[rowIndex]);
        return cellValuesForRows;
    }

    async clearDiscountMultiplierInputBoxUsingBackspace() {
        const existingText = await this.getTextDisplayedInDiscountMultiplierInputBox();
        for (let i = 0; i < existingText.length; i++) {
            await this.discountMultiplierInputBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    getValidationErrorMessage() {
        return this.discountMultiplierValidationSummary.getText();
    }

    async getTextDisplayedInDiscountMultiplierInputBox() {
        return await this.discountMultiplierInputBox.getAttribute('value');
    }

    async enterTextInSearchBox(text): Promise<void> {
        await this.pricedItemsSearchBox.click();
        await this.pricedItemsSearchBox.sendKeys(text);
    }

    async enterNewDiscountMultiplier(discountValue) {
        await this.clearDiscountMultiplierInputBoxUsingBackspace();
        await this.discountMultiplierInputBox.sendKeys(discountValue);
    }

    async cancelChangesToDiscountMultiplier() {
        await this.cancelButton.click();
    }

    async clickChangeDiscountMultiplierButton() {
        await this.changeMultiplierButton.click();
    }

    async isApplyDiscountMultiplierButtonDisplayed() {
        return await this.applyDiscountMultiplierButton.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    async getTextDisplayedOnApplyDiscountMultiplierButton() {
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

    async isGroupExpanded(requiredHeaderRowText) {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGroupHeaderRow(requiredHeaderRowText));
        return await this.getGroupHeaderRow(requiredHeaderRowText).getAttribute('aria-expanded').then((groupIsExpanded) => {
            return (groupIsExpanded === 'true');
        });
    }

    async getCellValuesForGroupHeaderRow(requiredHeaderRowText) {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGroupHeaderRow(requiredHeaderRowText));

        const allColumns = await this.getAllColumnsInGroupHeaderRow(requiredHeaderRowText);
        const columnValues: string[] = [];
        for (let i = 0; i <= allColumns.length - 1; i++) {
            const columnValue = await allColumns[i].getText();
            columnValues.push(columnValue.trim());
        }
        return columnValues;
    }


    async getNumberOfAllDataRows() {
        const noOfRows = await this.allDataRows.count();
        return noOfRows;
    }

    async collapseGroup(requiredHeaderRowText) {
        const groupExpanded = await this.isGroupExpanded(requiredHeaderRowText);
        if (groupExpanded === true) {
            await this.getGroupToggleArrow(requiredHeaderRowText).click();
        }
    }

    async expandAllGroups(...columns) {
        for (let colIndex = 0; colIndex <= columns.length - 1; colIndex++) {
            const allGroupHeaders = await this.getAllGroupHeadersGroupedByColumn(columns[colIndex]);
            for (let groupRowIndex = 0; groupRowIndex < allGroupHeaders.length; groupRowIndex++) {
                await this.getGroupToggleArrow(allGroupHeaders[groupRowIndex]).click();
            }
        }
    }

    async expandGroups(...requiredHeaderRowText) {
        for (let headerRowTextIndex = 0; headerRowTextIndex <= requiredHeaderRowText.length - 1; headerRowTextIndex++) {
            await this.getGroupToggleArrow(requiredHeaderRowText[headerRowTextIndex]).click();
        }
    }

    async collapseGroups(...requiredHeaderRowText) {
        for (let headerRowTextIndex = 0; headerRowTextIndex <= requiredHeaderRowText.length - 1; headerRowTextIndex++) {
            await this.getGroupToggleArrow(requiredHeaderRowText[headerRowTextIndex]).click();
        }
    }

    async expandGroup(requiredHeaderRowText) {
        const groupExpanded = await this.isGroupExpanded(requiredHeaderRowText);
        if (groupExpanded === false) {
            await this.getGroupToggleArrow(requiredHeaderRowText).click();
        }
    }

    async getNumberOfGroupHeaderRowsGroupedByColumn(column: PricedItemsGridColumns) {
        const noOfGroupHeaderRows = await this.pricedItemsDataTable.all(by.css('[data-test-group-header="' + column + '"]')).count();
        return noOfGroupHeaderRows;
    }

    async getAllGroupHeadersGroupedByColumn(groupedByColumn: PricedItemsGridColumns) {
        const noOfGroupRows = await this.getNumberOfGroupHeaderRowsGroupedByColumn(groupedByColumn);
        const allGroupHeaders: string[] = [];
        for (let i = 0; i < noOfGroupRows; i++) {
            const groupHeader = await this.getAllGroupHeaderRows(groupedByColumn).get(i).getAttribute('data-test-group-value');
            allGroupHeaders.push(groupHeader.trim());
        }
        return allGroupHeaders;
    }

    async selectAllRows() {
        await this.selectAllCheckbox.click();
    }

    async unselectAllRows(): Promise<void> {
        await this.selectAllCheckbox.click();
    }

    async clickExportButton() {
        await this.exportButton.click();
    }

    isSubMenuDisplayed() {
        return this.subMenu.isDisplayed().then(() => true, () => false);
    }

    async getErrorMessageText() {
        return await this.invalidValueErrorMessage.getText();
    }

    async isInvalidValueErrorMessageDisplayed() {
        return await this.invalidValueErrorMessage.isPresent();
    }

    isCancelChangesIconDisplayed() {
        this.gridEditInputBox.click();
        return this.cancelChangesIcon.isDisplayed();
    }

    async clearGridUsingBackspace(rowIndex: number, column: PricedItemsGridColumns): Promise<void> {
        const existingText = await this.getRequiredCellValue(rowIndex, column);
        await this.getGridCell(rowIndex, column).click();
        await browserWaitUntilVisibilityOf(this.gridEditInputBox, 1000);
        for (let i = 0; i < existingText.length; i++) {
            await this.gridEditInputBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    clickCancelChangesIcon(): void {
        this.cancelChangesIcon.click();
    }

    async isSelectRowCheckboxSelected() {
        const allCheckboxes = await this.getAllSelectRowCheckboxes();
        const allSelectRowCheckboxes = [];
        for (let i = 0; i < allCheckboxes.length; i++) {
            const isDisplayed = await allCheckboxes[i].element(by.tagName('input')).getAttribute('value');
            allSelectRowCheckboxes.push(isDisplayed === 'true' ? true : false);
        }
        return allSelectRowCheckboxes;
    }

    async selectRows(...rowIndexes) {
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

    getNumberOfRowsInHeadersTable() {
        return this.allRowsInPricedItemsHeadersTable.count();
    }

    getNumberOfColumnsInGrid() {
        return this.allColumnsInPricedItemsGrid.count();
    }

    getColumnHeadersInGrid() {
        return this.getNumberOfColumnsInGrid().then((numberOfColumns) => {
            const headers = [];
            for (let i = 0; i <= numberOfColumns - 1; i++) {
                headers.push(this.allColumnsInPricedItemsGrid.get(i).getText())
            }
            return Promise.all(headers);
        });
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

    // async getAllCellValuesForRow(rowIndex) {
    //     const allCellValues = [];

    //     await Object.keys(PricedItemsGridColumns).forEach(async (key) => {
    //         if (key === 'System' || key === 'Material') { }
    //         else {
    //             allCellValues.push(
    //                 await this.pricedItemsHeadersTable.element(by.css('[data-test-header="' + PricedItemsGridColumns[key] + '"]')).isPresent()
    //                     .then((result) => {
    //                         if (result) {
    //                             browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowIndex, PricedItemsGridColumns[key]));
    //                             return this.getRequiredCellValue(rowIndex, PricedItemsGridColumns[key]).then((cellValue) => {
    //                                 return cellValue;
    //                             });
    //                         }
    //                     })
    //             );
    //         }
    //     });

    //     return await Promise.all(allCellValues).then((values) => values.filter((val) => val !== undefined));
    // }

    async getAllCellValuesForRow(rowIndex) {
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

    async getText(element: ElementFinder) {
        return element.getText()
    }

    async enterNewValueInGridCell(rowIndex: number, column: PricedItemsGridColumns, newValue) {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowIndex, column));
        await this.getGridCell(rowIndex, column).click();
        await this.gridEditInputBox.sendKeys(newValue + protractor.Key.ENTER);
    }

    async cancelChangesUsingEscapeKey(rowIndex: number, column: PricedItemsGridColumns) {
        await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowIndex, column));
        await this.getGridCell(rowIndex, column).click();
        await this.gridEditInputBox.sendKeys(protractor.Key.ESCAPE);
    }

    getNumberOfMaterailImages() {
        return this.allMaterialImages.count();
    }

    getAllMaterialImages() {
        return this.getNumberOfMaterailImages().then((noOfImages) => {
            const allMaterialImages = [];
            for (let i = 0; i < noOfImages; i++) {
                allMaterialImages.push(this.allMaterialImages.get(i).getAttribute('src'));
            }
            return Promise.all(allMaterialImages);
        })
    }

    async isGridInputBoxDisplayed(): Promise<boolean> {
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