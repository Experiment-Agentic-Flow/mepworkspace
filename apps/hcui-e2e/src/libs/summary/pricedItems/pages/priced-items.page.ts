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
    Drawing = "drawingName"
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
    pricedItemsSearchBox = this.pricedItemsGrid.element(by.css('div[class^="dx-datagrid-search-panel"]')).element(by.css('input[class="dx-texteditor-input"]'));
    searchBoxClearIcon = this.pricedItemsGrid.element(by.css('span[class="dx-icon dx-icon-clear"]'));
    laborTotal = browser.element(by.css('[data-test="total-labor"]'));
    materialTotal = browser.element(by.css('[data-test="total-material"]'));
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

    getRequiredCellValue(row, column: PricedItemsGridColumns): promise.Promise<string> {
        browser.executeScript("arguments[0].scrollIntoView()", this.getGridCell(row, column));
        return this.pricedItemsDataTable.all(by.css('[data-test-field="' + column + '"]')).get(row).getText();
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
    getNumberOfAllGroupHeaderRows(): promise.Promise<number> {
        return this.pricedItemsDataTable.all(by.className("dx-row dx-column-lines dx-group-row")).count();
    }

    isColumnDisplayed(column: PricedItemsGridColumns): promise.Promise<boolean> {
        return this.getColumnHeaderCell(column).isPresent().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    private getAllGroupedByColumnsInHeaderPanel(): ElementArrayFinder { return this.groupPanel.all(by.css('div[class="dx-group-panel-item dx-datagrid-action dx-datagrid-drag-action"]')) }
    private getColumnHeaderCell(column: PricedItemsGridColumns): ElementFinder { return this.pricedItemsHeadersTable.all(by.css('[data-test-header="' + column + '"]')).first() };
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

    private getColumnInGroupPanel(column: PricedItemsGridColumns): ElementFinder {
        return this.getAllGroupedByColumnsInHeaderPanel().filter((columnInHeaderPanel) => {
            return columnInHeaderPanel.getText().then((columnName) => {
                const columnNameInLowerCaseWithoutSpaces = columnName.toLowerCase().replace(/ +/g, "");
                return column.toLowerCase() === columnNameInLowerCaseWithoutSpaces;
            })
        }).first();
    }

    private rightClickOnColumnInGroupPanel(column: PricedItemsGridColumns): void {
        browser.actions().mouseMove(this.getColumnInGroupPanel(column)).perform();
        browser.actions().click(protractor.Button.RIGHT).perform();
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

    getMaterialTotal(): promise.Promise<string> {
        return this.materialTotal.getText();
    }

    getLaborTotal(): promise.Promise<string> {
        return this.laborTotal.getText();
    }

    isCorrectTextColorDisplayedForCellValue(rowIndex, column: PricedItemsGridColumns): promise.Promise<boolean> {
        browser.executeScript("arguments[0].scrollIntoView()", this.getGridCell(rowIndex, column));
        return this.getGridCell(rowIndex, column).getAttribute('class').then((className) => {
            return className.includes('edited-cell-value') ? true : false;
        })
    }

    getAllCellValuesForColumn(column: PricedItemsGridColumns): promise.Promise<string[]> {

        return this.getAllCellElementsForColumn(column).then((cells: ElementFinder[]) => {
            const allCellValues: promise.Promise<string>[] = [];
            for (let i = 0; i < cells.length; i++) {
                allCellValues.push(browser.executeScript('arguments[0].scrollIntoView()', cells[i]).then(() => {
                    return cells[i].getText();
                }));
            }
            browser.executeScript('arguments[0].scrollIntoView()', cells[0])
            return Promise.all(allCellValues);
        });
    }

    getCellValueForRows(column: PricedItemsGridColumns, ...rowIndexes): promise.Promise<string[]> {
        return this.getAllCellValuesForColumn(column).then((allCellValues) => {
            const cellValuesForRows: string[] = rowIndexes.map((rowIndex) => allCellValues[rowIndex]);
            return cellValuesForRows;
        });
    }

    async clearDiscountMultiplierInputBoxUsingBackspace() {
        const existingText = await this.getTextDisplayedInDiscountMultiplierInputBox();
        for (let i = 0; i < existingText.length; i++) {
            await this.discountMultiplierInputBox.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    getValidationErrorMessage(): promise.Promise<string> {
        return this.discountMultiplierValidationSummary.getText();
    }

    getTextDisplayedInDiscountMultiplierInputBox(): promise.Promise<string> {
        return this.discountMultiplierInputBox.getAttribute('value');
    }

    enterTextInSearchBox(text): void {
        this.pricedItemsSearchBox.click();
        this.pricedItemsSearchBox.sendKeys(text);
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

    isApplyDiscountMultiplierButtonDisplayed(): promise.Promise<boolean> {
        return this.applyDiscountMultiplierButton.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }

    getTextDisplayedOnApplyDiscountMultiplierButton(): promise.Promise<string> {
        return this.applyDiscountMultiplierButton.getText();
    }

    clearTextInSearchBox(): void {
        this.searchBoxClearIcon.click();
    }

    clearSearchBoxUsingBackspace(): void {
        this.pricedItemsSearchBox.click();
        this.pricedItemsSearchBox.getAttribute('value').then((existingText) => {
            for (let i = 0; i < existingText.length; i++) {
                this.pricedItemsSearchBox.sendKeys(protractor.Key.BACK_SPACE);
            }
            this.pricedItemsSearchBox.sendKeys(protractor.Key.ENTER);
        })
    }

    ungroupColumn(column: PricedItemsGridColumns): void {
        this.rightClickOnColumnInGroupPanel(column);
        browser.actions().mouseMove(this.ungroupSubMenu).perform();
        browser.actions().click().perform();
    }

    ungroupAllColumns(column: PricedItemsGridColumns): void {
        this.rightClickOnColumnInGroupPanel(column);
        browser.actions().mouseMove(this.ungroupAllSubMenu).perform();
        browser.actions().click().perform();
    }

    ungroupColumnDragAndDrop(column: PricedItemsGridColumns): void {
        browser.executeScript('window.scrollTo(0,0);')
        browser.actions().dragAndDrop(this.getColumnInGroupPanel(column), this.pricedItemsHeadersTable).perform()
    }

    isGroupExpanded(requiredHeaderRowText): promise.Promise<boolean> {
        browser.executeScript('arguments[0].scrollIntoView()', this.getGroupHeaderRow(requiredHeaderRowText));
        return this.getGroupHeaderRow(requiredHeaderRowText)
            .getAttribute('aria-expanded').then((groupIsExpanded) => {
                return (groupIsExpanded === 'true');
            });
    }

    getCellValuesForGroupHeaderRow(requiredHeaderRowText): promise.Promise<string[]> {
        browser.executeScript('arguments[0].scrollIntoView()', this.getGroupHeaderRow(requiredHeaderRowText));

        return this.getAllColumnsInGroupHeaderRow(requiredHeaderRowText).then((allColumns) => {
            const columnValues: string[] = [];
            for (let i = 0; i <= allColumns.length - 1; i++) {
                allColumns[i].getText().then((columnValue) => {
                    columnValues.push(columnValue.trim());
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

    collapseGroup(requiredHeaderRowText): void {
        this.isGroupExpanded(requiredHeaderRowText).then((groupExpanded) => {
            if (groupExpanded === true) {
                this.getGroupToggleArrow(requiredHeaderRowText).click();
            }
        });
    }

    expandAllGroups(...columns): void {
        columns.forEach((column) => {
            this.getAllGroupHeadersGroupedByColumn(column).then((allGroupHeaders) => {
                for (let groupRowIndex = 0; groupRowIndex < allGroupHeaders.length; groupRowIndex++) {
                    this.expandGroup(allGroupHeaders[groupRowIndex]);
                }
            })
        })

    }

    expandGroup(requiredHeaderRowText): void {
        this.isGroupExpanded(requiredHeaderRowText).then((groupExpanded) => {
            if (groupExpanded === false) {
                this.getGroupToggleArrow(requiredHeaderRowText).click();
            }
        });
    }

    async getNumberOfGroupHeaderRowsGroupedByColumn(column: PricedItemsGridColumns): promise.Promise<number> {
        const noOfGroupHeaderRows = await this.pricedItemsDataTable.all(by.css('[data-test-group-header="' + column + '"]')).count();
        return noOfGroupHeaderRows;
    }

    async getAllGroupHeadersGroupedByColumn(groupedByColumn: PricedItemsGridColumns): promise.Promise<string[]> {
        const noOfGroupRows = await this.getNumberOfGroupHeaderRowsGroupedByColumn(groupedByColumn);
        const allGroupHeaders: string[] = [];
        for (let i = 0; i < noOfGroupRows; i++) {
            const groupHeader = await this.getAllGroupHeaderRows(groupedByColumn).get(i).getAttribute('data-test-group-value');
            allGroupHeaders.push(groupHeader.trim());
        }
        return allGroupHeaders;
    }

    getTextInHeaderPanel(): promise.Promise<string> {
        return this.headerPanel.getText();
    }

    groupColumnDragAndDrop(column: PricedItemsGridColumns): void {
        browser.actions().dragAndDrop(this.getColumnHeaderCell(column), this.headerPanel).perform();
    }

    async selectAllRows() {
        await this.selectAllCheckbox.click();
    }

    unselectAllRows(): void {
        this.selectAllCheckbox.click();
    }

    async clickExportButton() {
        await this.exportButton.click();
        await browserWaitUntilVisibilityOf(this.subMenu, 1000);
    }

    isSubMenuDisplayed(): promise.Promise<boolean> {
        return this.subMenu.isDisplayed().then(() => true, () => false);
    }

    getErrorMessageText(): promise.Promise<string> {
        return this.invalidValueErrorMessage.getText();
    }

    isInvalidValueErrorMessageDisplayed(): promise.Promise<boolean> {
        this.gridEditInputBox.click();
        return this.invalidValueErrorMessage.isDisplayed().then(() => true, () => false);
    }

    isCancelChangesIconDisplayed(): promise.Promise<boolean> {
        this.gridEditInputBox.click();
        return this.cancelChangesIcon.isDisplayed();
    }

    clearGridUsingBackspace(rowIndex: number, column: PricedItemsGridColumns): void {
        this.getRequiredCellValue(rowIndex, column).then((existingText) => {
            this.getGridCell(rowIndex, column).click();
            browserWaitUntilVisibilityOf(this.gridEditInputBox, 1000)
            for (let i = 0; i < existingText.length; i++) {
                this.gridEditInputBox.sendKeys(protractor.Key.BACK_SPACE);
            }
            //this.gridEditInputBox.sendKeys(protractor.Key.ENTER);
        })
    }

    clickCancelChangesIcon(): void {
        this.gridEditInputBox.click();
        this.cancelChangesIcon.click();
    }

    isSelectRowCheckboxSelected(): promise.Promise<boolean[]> {
        return this.getAllSelectRowCheckboxes().then((allCheckboxes) => {
            const allSelectRowCheckboxes: promise.Promise<boolean>[] = [];
            for (let i = 0; i < allCheckboxes.length; i++) {
                allSelectRowCheckboxes.push(allCheckboxes[i].element(by.tagName('input')).getAttribute('value').then((isDisplayed) => {
                    return isDisplayed === 'true' ? true : false
                }))
            }
            return Promise.all(allSelectRowCheckboxes);
        })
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

    unselectRows(...rowIndexes): void {
        rowIndexes.forEach((rowIndex) => {
            this.getAllSelectRowCheckboxes().then((allCheckboxes) => {
                allCheckboxes[rowIndex].click();
            })
        })
    }

    getNumberOfRowsInHeadersTable(): promise.Promise<number> {
        return this.allRowsInPricedItemsHeadersTable.count();
    }

    getNumberOfColumnsInGrid(): promise.Promise<number> {
        return this.allColumnsInPricedItemsGrid.count();
    }

    getColumnHeadersInGrid(): promise.Promise<string[]> {
        return this.getNumberOfColumnsInGrid().then((numberOfColumns) => {
            const headers: promise.Promise<string>[] = [];
            for (let i = 0; i <= numberOfColumns - 1; i++) {
                headers.push(this.allColumnsInPricedItemsGrid.get(i).getText())
            }
            return Promise.all(headers);
        });
    }

    getNumberOfDisplayedRowsInDataTable(): promise.Promise<number> {
        return this.allRowsInPricedItemsDataTable.count().then((numberOfAllRows) => {
            let numberOfDisplayedRows = 0;
            const numberOfDisplayedRowsArray = [];
            for (let i = 0; i < numberOfAllRows; i++) {
                browser.executeScript('arguments[0].scrollIntoView()', this.allRowsInPricedItemsDataTable.get(i));
                numberOfDisplayedRowsArray.push(this.allRowsInPricedItemsDataTable.get(i).isDisplayed().then((isDisplayed) => {
                    return isDisplayed ? numberOfDisplayedRows++ : numberOfDisplayedRows = numberOfDisplayedRows
                }));
            }
            return Promise.all(numberOfDisplayedRowsArray).then(values => values.pop());
        });
    }

    getAllCellValuesForRow(rowIndex): promise.Promise<string[]> {
        const allCellValues = [];

        Object.keys(PricedItemsGridColumns).forEach((key) => {
            if (key === 'System' || key === 'Material') { }
            else {
                allCellValues.push(
                    this.pricedItemsHeadersTable.element(by.css('[data-test-header="' + PricedItemsGridColumns[key] + '"]')).isPresent()
                        .then((result) => {
                            if (result) {
                                browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowIndex, PricedItemsGridColumns[key]));
                                return this.getRequiredCellValue(rowIndex, PricedItemsGridColumns[key]).then((cellValue) => {
                                    return cellValue;
                                });
                            }
                        })
                );
            }
        });

        return Promise.all(allCellValues).then((values) => values.filter((val) => val !== undefined));
    }

    enterNewValueInGridCell(rowIndex: number, column: PricedItemsGridColumns, newValue): void {
        browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowIndex, column));

        this.getGridCell(rowIndex, column).click();
        this.gridEditInputBox.isDisplayed().then(() => {
        }, () => {
            this.getGridCell(rowIndex, column).click();
            browserWaitUntilVisibilityOf(this.gridEditInputBox, 1000);
        });

        this.gridEditInputBox.sendKeys(newValue + protractor.Key.ENTER);
    }

    getNumberOfMaterailImages(): promise.Promise<number> {
        return this.allMaterialImages.count();
    }

    getAllMaterialImages(): promise.Promise<string[]> {
        return this.getNumberOfMaterailImages().then((noOfImages) => {
            const allMaterialImages: promise.Promise<string>[] = [];
            for (let i = 0; i < noOfImages; i++) {
                allMaterialImages.push(this.allMaterialImages.get(i).getAttribute('src'));
            }
            return Promise.all(allMaterialImages);
        })
    }

    isGridCellEditable(rowIndex: number, column: PricedItemsGridColumns): promise.Promise<boolean> {
        this.getGridCell(rowIndex, column).click();
        return this.gridEditInputBox.isDisplayed().then(() => {
            this.clickOutsideOfGridCell();
            return true;
        }, () => {
            this.clickOutsideOfGridCell();
            return false;
        })

    }

    clickOutsideOfGridCell(): void {
        browser.executeScript('arguments[0].scrollIntoView()', this.getAllColumnsForRow(0).get(1));
        this.getAllColumnsForRow(0).then((allColumns) => {
            allColumns[1].click();
        })
        browserWaitUntilInvisibilityOf(this.gridEditInputBox, 1000)
    }
}