import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../../common/utils/browser-wait-helper.util';

export enum PricedItemsGridColumns {
    System = "system",
    Material = "material",
    ItemType = "itemType",
    ItemDescription = "itemDescription",
    Size = "size",
    Manufacturer = "manufacturer",
    Quantity = "quantity",
    Price = "price",
    DiscountMultiplier = "discountMultiplier",
    NetPrice = "netPrice",
    Labor = "laborHours",
    TotalPrice = "totalPrice",
    TotalLabor = "totalLabor",
};

export class PricedItemsPage {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));
    pricedItemsHeadersTable = this.pricedItemsGrid.element(by.css('div[class^="dx-datagrid-headers dx-datagrid-nowrap"]'));
    allColumnsInPricedItemsGrid = this.pricedItemsHeadersTable.all(by.tagName('td'));
    allRowsInPricedItemsHeadersTable = this.pricedItemsHeadersTable.all(by.tagName('tr'));
    pricedItemsDataTable = browser.element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap'));
    allRowsInPricedItemsDataTable = this.pricedItemsDataTable.all(by.tagName('tr'));
    gridEditInputBox = browser.element(by.css('input[id^="dx-col-"]'));
    selectAllCheckbox = this.pricedItemsHeadersTable.element(by.className('dx-checkbox-icon'));
    cancelChangesIcon = browser.element(by.css('div[title="Cancel changes"]'));
    invalidValueErrorMessage = browser.element(by.css('div[class^="dx-invalid-message"]'));
    allMaterialImages = browser.element.all(by.css('img[data-test-field="material-image"]'));
    exportButton = this.pricedItemsGrid.element(by.css('div[title="Export"]'));
    subMenu = browser.element(by.css('div[class="dx-submenu"]'));
    exportAllDataMenu = this.subMenu.element(by.cssContainingText('span.dx-menu-item-text', 'Export all data'));
    exportSelectedRowsMenu = this.subMenu.element(by.cssContainingText('span.dx-menu-item-text', 'Export selected rows'));
    headerPanel = this.pricedItemsGrid.element(by.className('dx-datagrid-header-panel'));
    allGroupHeaderRows = this.pricedItemsDataTable.all(by.css('tr[class^="dx-row dx-column-lines"]'));
    allDataRows = this.pricedItemsDataTable.all(by.css('tr[class^="dx-row dx-data-row"]'));
    subMenuPopup = browser.element(by.className('dx-submenu'));
    ungroupSubMenu = browser.element(by.cssContainingText('span.dx-menu-item-text', 'Ungroup'));
    ungroupAllSubMenu = browser.element(by.cssContainingText('span.dx-menu-item-text', 'Ungroup All'))
    groupPanel = this.pricedItemsGrid.element(by.className('dx-datagrid-group-panel'));
    pricedItemsSearchBox = this.pricedItemsGrid.element(by.css('input[class="dx-texteditor-input"]'));
    searchBoxClearIcon = this.pricedItemsGrid.element(by.css('span[class="dx-icon dx-icon-clear"]'));

    getRequiredCellValue(row, gridColumn: PricedItemsGridColumns): promise.Promise<string> { return this.pricedItemsDataTable.all(by.css('[data-test-field="' + gridColumn + '"]')).get(row).getText() }

    private getColumnHeaderCellFor(gridColumn: PricedItemsGridColumns): ElementFinder { return this.pricedItemsHeadersTable.all(by.css('[data-test-header="' + gridColumn + '"]')).first() };
    private getAllColumnsInGroupHeaderRow(headerRowIndex): ElementArrayFinder { return this.pricedItemsDataTable.all(by.css('tr[class^="dx-row dx-column-lines dx-group-row"]')).get(headerRowIndex).all(by.tagName("td")); }
    private getAllGroupHeaderRowsGroupedByColumn(groupedByColumn: PricedItemsGridColumns): ElementArrayFinder { return this.pricedItemsDataTable.all(by.css('[data-test-group-header="' + groupedByColumn + '"]')) }
    private getRequiredCell(row, gridColumn): ElementFinder { return this.pricedItemsDataTable.all(by.css('[data-test-field="' + gridColumn + '"]')).get(row) }
    private getAllSelectRowCheckboxes(): any { return this.pricedItemsDataTable.all(by.css('div[class^="dx-select-checkbox"]')) }
    private getAllColumnsForRow(row): ElementArrayFinder { return this.allRowsInPricedItemsDataTable.get(row).all(by.tagName('td')) };

    private clickRequiredCell(row, colNameDataTest: PricedItemsGridColumns): void {
        this.getRequiredCell(row, colNameDataTest).click();
    }
    private clickGridInputbox(): any {
        this.gridEditInputBox.click();
    }

    private getGroupHeaderRowGroupedByWithText(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText): ElementArrayFinder {
        return this.getAllGroupHeaderRowsGroupedByColumn(groupedByColumn).filter((headerRow) => {
            return headerRow.getText().then((headerRowText) => {
                return headerRowText === requiredHeaderRowText;
            })
        })
    }

    enterTextInPricedItemsSearchBox(text): void {
        this.pricedItemsSearchBox.click();
        this.pricedItemsSearchBox.sendKeys(text);
    }

    clearTextInSearchBox(): void {
        this.searchBoxClearIcon.click();
    }

    clearSearchBoxUsingBackspace(): void {
        this.pricedItemsSearchBox.click();
        this.pricedItemsSearchBox.getAttribute('value').then((existingText)=>{
            for (let i = 0; i < existingText.length; i++) {
                this.pricedItemsSearchBox.sendKeys(protractor.Key.BACK_SPACE);
            }
            this.pricedItemsSearchBox.sendKeys(protractor.Key.ENTER);
        })
        

    }

    getAllColumnValuesForGroupHeaderRow(headerRowIndex): promise.Promise<string[]> {
        return this.getAllColumnsInGroupHeaderRow(headerRowIndex).then((allColumns) => {
            const columnValues: string[] = [];
            for (let i = 0; i <= allColumns.length - 1; i++) {
                allColumns[i].getText().then((columnValue) => {
                    columnValues.push(columnValue)
                })
            }
            return columnValues;
        })
    }

    getNumberOfAllDataRows(): promise.Promise<number> {
        return this.allDataRows.count();
    }

    clickGroupHeaderRowGroupedByWithText(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText): void {
        this.getGroupHeaderRowGroupedByWithText(groupedByColumn, requiredHeaderRowText).first().click();
    }

    getNumberOfGroupHeaderRowsGroupedByColumn(groupedByColumn): promise.Promise<number> {
        return this.getAllGroupHeaderRowsGroupedByColumn(groupedByColumn).count();
    }

    getAllGroupHeadersGroupedByColumn(groupedByColumn): promise.Promise<string[]> {
        return this.getNumberOfGroupHeaderRowsGroupedByColumn(groupedByColumn).then((noOfGroupRows) => {
            const allGroupHeaders: string[] = [];
            for (let i = 0; i < noOfGroupRows; i++) {
                this.getAllGroupHeaderRowsGroupedByColumn(groupedByColumn).get(i).getText().then((groupHeader) => {
                    allGroupHeaders.push(groupHeader);
                })
            }
            return allGroupHeaders;
        })
    }

    getTextInHeaderPanel(): promise.Promise<string> {
        return this.headerPanel.getText();
    }

    dragAndDropColumnHeaderToGroupByArea(gridColumn: PricedItemsGridColumns): void {
        browser.actions().dragAndDrop(this.getColumnHeaderCellFor(gridColumn), this.headerPanel).perform();
    }

    selectAllRows(): void {
        this.selectAllCheckbox.click();
    }

    clickExportButton(): void {
        this.exportButton.click();
        browserWaitUntilVisibilityOf(this.subMenu, 1000);
    }

    isSubMenuDisplayed(): promise.Promise<boolean> {
        return this.subMenu.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })

    }

    getErrorMessageText(): promise.Promise<string> {
        return this.invalidValueErrorMessage.getText();
    }

    isInvalidValueErrorMessageDisplayed(): promise.Promise<boolean> {
        this.clickGridInputbox();
        return this.invalidValueErrorMessage.isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    isCancelChangesIconDisplayed(): promise.Promise<boolean> {
        this.clickGridInputbox();
        return this.cancelChangesIcon.isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    clearGridUsingBackspace(row, column: PricedItemsGridColumns): void {
        this.getRequiredCellValue(row, column).then((existingText) => {
            this.clickRequiredCell(row, column);
            browserWaitUntilVisibilityOf(this.gridEditInputBox, 1000)
            for (let i = 0; i < existingText.length; i++) {
                this.gridEditInputBox.sendKeys(protractor.Key.BACK_SPACE);
            }
            this.gridEditInputBox.sendKeys(protractor.Key.ENTER);
        })
    }

    clickCancelChangesIcon(): void {
        this.clickGridInputbox();
        this.cancelChangesIcon.click();
    }

    isSelectRowCheckboxSelected(): promise.Promise<boolean[]> {
        return this.getAllSelectRowCheckboxes().then((allCheckboxes) => {
            const allSelectRowCheckboxes: string[] = [];
            allCheckboxes.forEach((checkbox) => {
                checkbox.getAttribute('aria-checked').then((isCheckboxSelected) => {
                    allSelectRowCheckboxes.push(isCheckboxSelected);
                })
            })
            return allSelectRowCheckboxes;
        })
    }

    selectRow(row): void {
        this.getAllSelectRowCheckboxes().then((allCheckboxes) => {
            allCheckboxes[row].click();
        })
    }

    getNumberOfRowsInPricedItemsHeadersTable(): promise.Promise<number> {
        return this.allRowsInPricedItemsHeadersTable.count();
    }

    getNumberOfColumnsInPricedItemsGrid(): promise.Promise<number> {
        return this.allColumnsInPricedItemsGrid.count();
    }

    getColumnHeadersInPricedItemsGrid(): promise.Promise<string[]> {
        return this.getNumberOfColumnsInPricedItemsGrid().then((numberOfColumns) => {
            const headers: string[] = [];
            for (let i = 0; i <= numberOfColumns - 1; i++) {
                this.allColumnsInPricedItemsGrid.get(i).getText().then((headerText) => {
                    headers.push(headerText);
                })
            }
            return headers;
        })
    }

    getNumberOfDisplayedRowsInPricedItemsDataTable(): promise.Promise<number> {
        return this.allRowsInPricedItemsDataTable.count().then((numberOfAllRows) => {
            let numberOfDisplayedRows = 0;
            for (let i = 0; i < numberOfAllRows - 1; i++) {
                if (this.allRowsInPricedItemsDataTable.get(i).isDisplayed()) numberOfDisplayedRows++;
                else numberOfDisplayedRows = numberOfDisplayedRows;
            }
            return numberOfDisplayedRows;
        })
    }

    getAllCellValuesForRow(row): promise.Promise<{ [prop: string]: string }[]> {
        const allCellValues = [];
        Object.keys(PricedItemsGridColumns).forEach((key) => {
            const columnValuePair = {};
            allCellValues.push(this.getRequiredCellValue(row, PricedItemsGridColumns[key]).then((cellValue) => {
                columnValuePair[key] = cellValue;
                return columnValuePair;
            }))
        })
        return Promise.all(allCellValues);
    }

    enterNewValueInGridCell(row, column: PricedItemsGridColumns, newValue): void {
        this.gridEditInputBox.isDisplayed().then(() => {
        }, () => {
            this.clickRequiredCell(row, column);
            browserWaitUntilVisibilityOf(this.gridEditInputBox, 1000);
        });
        this.gridEditInputBox.clear();
        this.gridEditInputBox.sendKeys(newValue + protractor.Key.ENTER);
    }

    getNumberOfMaterailImages(): promise.Promise<number> {
        return this.allMaterialImages.count();
    }

    getAllMaterialImages(): promise.Promise<string[]> {
        return this.getNumberOfMaterailImages().then((noOfImages) => {
            const allMaterialImages: string[] = [];
            for (let i = 0; i < noOfImages; i++) {
                this.allMaterialImages.get(i).getAttribute('src').then((materialImageUrl) => {
                    allMaterialImages.push(materialImageUrl);
                })
            }
            return allMaterialImages;
        })
    }

    isGridCellEditable(row, column: PricedItemsGridColumns): promise.Promise<boolean> {
        this.clickRequiredCell(row, column);
        return this.gridEditInputBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    clickOutsideOfGridCell(): void {
        this.getAllColumnsForRow(0).then((allColumns) => {
            allColumns[1].click();
        })
        browserWaitUntilInvisibilityOf(this.gridEditInputBox, 1000)
    }
}