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
    allMaterialImages = browser.element.all(by.css('div[data-test-field="material"] > img'));
    exportButton = this.pricedItemsGrid.element(by.css('div[title="Export"]'));
    subMenu = browser.element(by.css('div[class="dx-submenu"]'));
    exportAllDataMenu = this.subMenu.element(by.cssContainingText('span.dx-menu-item-text', 'Export all data'));
    exportSelectedRowsMenu = this.subMenu.element(by.cssContainingText('span.dx-menu-item-text', 'Export selected rows'));
    headerPanel = this.pricedItemsGrid.element(by.className('dx-datagrid-header-panel'));
    groupPanel = this.pricedItemsGrid.element(by.className('dx-datagrid-group-panel'));
    allDataRows = this.pricedItemsDataTable.all(by.css('tr[class^="dx-row dx-data-row"]'));
    ungroupMenuPopup = browser.element(by.className('dx-submenu'));
    ungroupSubMenu = browser.element(by.cssContainingText('span.dx-menu-item-text', 'Ungroup'));
    ungroupAllSubMenu = browser.element(by.cssContainingText('span.dx-menu-item-text', 'Ungroup All'));
    applyDiscountMultiplierButton = browser.element(by.id('apply-discount-multiplier'));

    getRequiredCellValue(row, gridColumn: PricedItemsGridColumns): promise.Promise<string> { return this.pricedItemsDataTable.all(by.css('[data-test-field="' + gridColumn + '"]')).get(row).getText() }
    
    private getAllDisabledRightClickMenuElements(column: PricedItemsGridColumns): ElementArrayFinder { return browser.element(by.className('dx-menu-items-container')).all(by.css('div[class^="dx-state-disabled "]'))}
    private getAllGroupedByColumnsInHeaderPanel(): ElementArrayFinder { return this.groupPanel.all(by.css('div[class="dx-group-panel-item dx-datagrid-action dx-datagrid-drag-action"]')) }
    private getColumnHeaderCellFor(gridColumn: PricedItemsGridColumns): ElementFinder { return this.pricedItemsHeadersTable.all(by.css('[data-test-header="' + gridColumn + '"]')).first() };
    private getAllGroupHeaderRowsGroupedByColumn(groupedByColumn: PricedItemsGridColumns): ElementArrayFinder { return this.pricedItemsDataTable.all(by.css('[data-test-group-header="' + groupedByColumn + '"]')) }
    private getGridCell(row, gridColumn: PricedItemsGridColumns): ElementFinder { return this.pricedItemsDataTable.all(by.css('[data-test-field="' + gridColumn + '"]')).get(row) }
    private getAllSelectRowCheckboxes(): ElementArrayFinder { return this.pricedItemsDataTable.all(by.css('div[class^="dx-select-checkbox"]')) }
    private getAllColumnsForRow(row): ElementArrayFinder { return this.allRowsInPricedItemsDataTable.get(row).all(by.tagName('td')) };

    private getAllColumnsInGroupHeaderRow(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText): ElementArrayFinder {
        return this.getGroupHeaderRowGroupedByWithText(groupedByColumn, requiredHeaderRowText).all(by.tagName("td"));
    }

    private getGroupHeaderRowGroupedByWithText(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText): ElementFinder {
        return this.getAllGroupHeaderRowsGroupedByColumn(groupedByColumn).filter((headerRow) => {
            return headerRow.getText().then((headerRowText) => {
                return headerRowText === requiredHeaderRowText;
            })
        }).first().element(by.xpath('ancestor::tr'));
    }

    private getColumnInGroupPanel(ungroupByColumn: PricedItemsGridColumns): ElementFinder {
        return this.getAllGroupedByColumnsInHeaderPanel().filter((columnInHeaderPanel) => {
            return columnInHeaderPanel.getText().then((columnName) => {
                const columnNameInLowerCase = columnName.toLowerCase();
                const columnNameInLowerCaseWithoutSpaces = columnNameInLowerCase.replace(/ +/g, "");
                const ungroupByColumnInLowerCase = ungroupByColumn.toLowerCase();
                return ungroupByColumnInLowerCase === columnNameInLowerCaseWithoutSpaces;
            })
        }).first();
    }

    private rightClickOnColumnInGroupPanel(columnInGroupPanel: PricedItemsGridColumns): void {
        browser.actions().mouseMove(this.getColumnInGroupPanel(columnInGroupPanel)).perform();
        browser.actions().click(protractor.Button.RIGHT).perform();
    }

    isApplyDiscountMultiplierButtonDisplayed() : promise.Promise<boolean> {
        return this.applyDiscountMultiplierButton.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })
    }

    getTextDisplayedOnApplyDiscountMultiplierButton(): promise.Promise<string> {
        return this.applyDiscountMultiplierButton.getText().then((buttonText)=>{
            return buttonText;
        })
    }

    getAllDisabledRightClickMenus(column): promise.Promise<string[]> {
        this.rightClickOnColumnHeader(PricedItemsGridColumns.System);
        return this.getAllDisabledRightClickMenuElements(column).then((menus)=>{
            const disabledRightClickMenus : string[] =[];
            for(let i=0; i<menus.length; i++){
                menus[i].getText().then((menuText)=>{
                    disabledRightClickMenus.push(menuText);
                })
            }
            return disabledRightClickMenus;
        })
    }

    rightClickOnColumnHeader(columnHeader: PricedItemsGridColumns): void {        
            browser.actions().mouseMove(this.getColumnHeaderCellFor(columnHeader)).perform();
            browser.actions().click(protractor.Button.RIGHT).perform();
    }

    ungroupColumn(columnInGroupPanel: PricedItemsGridColumns): void {
        this.rightClickOnColumnInGroupPanel(columnInGroupPanel);
        browser.actions().mouseMove(this.ungroupSubMenu).perform();
        browser.actions().click().perform();
    }

    ungroupAllColumns(columnInGroupPanel: PricedItemsGridColumns): void {
        this.rightClickOnColumnInGroupPanel(columnInGroupPanel);
        browser.actions().mouseMove(this.ungroupAllSubMenu).perform();
        browser.actions().click().perform();
    }

    dragAndDropGroupedByColumnToHeaderRow(columnInGroupPanel: PricedItemsGridColumns): void {
        browser.actions().dragAndDrop(this.getColumnInGroupPanel(columnInGroupPanel),this.pricedItemsHeadersTable).perform()
    }

    isGroupExpanded(groupedByColumn, requiredHeaderRowText): promise.Promise<boolean> {
        return this.getGroupHeaderRowGroupedByWithText(groupedByColumn, requiredHeaderRowText).getAttribute('aria-expanded').then((groupIsExpanded) => {
            if (groupIsExpanded === 'true') return true;
            else return false;
        })
    }

    getAllColumnValuesForGroupHeaderRow(groupedByColumn: PricedItemsGridColumns, requiredHeaderRowText): promise.Promise<string[]> {
        return this.getAllColumnsInGroupHeaderRow(groupedByColumn, requiredHeaderRowText).then((allColumns) => {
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

    getNumberOfAllDisplayedDataRows(): promise.Promise<number> {
        return this.getNumberOfAllDataRows().then((numberOfAllRows) => {
            let numberOfDisplayedDataRows = 0;
            for (let i = 0; i < numberOfAllRows; i++) {
                this.allDataRows.get(i).isDisplayed().then(() => {
                    numberOfDisplayedDataRows = numberOfDisplayedDataRows + 1;
                })
            }
            return numberOfDisplayedDataRows;
        })
    }

    collapseGroup(groupedByColumn, requiredHeaderRowText): void {
        this.isGroupExpanded(groupedByColumn, requiredHeaderRowText).then((groupExpanded) => {
            if (groupExpanded === true) {
                this.getGroupHeaderRowGroupedByWithText(groupedByColumn, requiredHeaderRowText).click();
            } else { }
        })
    }

    expandGroup(groupedByColumn, requiredHeaderRowText): void {
        this.isGroupExpanded(groupedByColumn, requiredHeaderRowText).then((groupExpanded) => {
            if (groupExpanded === true) { }
            else {
                this.getGroupHeaderRowGroupedByWithText(groupedByColumn, requiredHeaderRowText).click();
            }
        })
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
        this.gridEditInputBox.click();
        return this.invalidValueErrorMessage.isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    isCancelChangesIconDisplayed(): promise.Promise<boolean> {
        this.gridEditInputBox.click();
        return this.cancelChangesIcon.isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    clearGridUsingBackspace(row, column: PricedItemsGridColumns): void {
        this.getRequiredCellValue(row, column).then((existingText) => {
            this.getGridCell(row, column).click();
            browserWaitUntilVisibilityOf(this.gridEditInputBox, 1000)
            for (let i = 0; i < existingText.length; i++) {
                this.gridEditInputBox.sendKeys(protractor.Key.BACK_SPACE);
            }
            this.gridEditInputBox.sendKeys(protractor.Key.ENTER);
        })
    }

    clickCancelChangesIcon(): void {
        this.gridEditInputBox.click();
        this.cancelChangesIcon.click();
    }

    isSelectRowCheckboxSelected(): promise.Promise<string[]> {
        return this.getAllSelectRowCheckboxes().then((allCheckboxes) => {
            const allSelectRowCheckboxes: string[] = [];
            for (let i = 0; i < allCheckboxes.length; i++) {
                allCheckboxes[i].getAttribute('aria-checked').then((isCheckboxSelected) => {
                    allSelectRowCheckboxes.push(isCheckboxSelected);
                })
            }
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
            this.getGridCell(row, column).click();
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
        this.getGridCell(row, column).click();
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