import { browser, by, promise, protractor, ElementArrayFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../../common/utils/browser-wait-helper.util';

export class PricedItemsPage {
    pricedItemsGrid = browser.element(by.id('priced-items-grid'));
    pricedItemsHeadersTable = this.pricedItemsGrid.element(by.className('dx-datagrid-headers dx-datagrid-nowrap'));
    allColumnsInPricedItemsGrid = this.pricedItemsHeadersTable.all(by.tagName('td'));
    allRowsInPricedItemsHeadersTable = this.pricedItemsHeadersTable.all(by.tagName('tr'));
    pricedItemsDataTable = browser.element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap'));
    allRowsInPricedItemsDataTable = this.pricedItemsDataTable.all(by.tagName('tr'));
    gridEditInputBox = browser.element(by.css('input[id^="dx-col-"]'));
    selectAllCheckbox = this.pricedItemsHeadersTable.element(by.className('dx-checkbox-icon'));
    cancelChangesIcon = browser.element(by.css('div[title="Cancel changes"]'));
    invalidValueErrorMessage = browser.element(by.css('div[class^="dx-invalid-message"]'));
    allMaterialImages = browser.element.all(by.css('img[data-test="material-image"]'));
    exportButton = this.pricedItemsGrid.element(by.css('div[title="Export"]'));
    subMenu = browser.element(by.css('div[class="dx-submenu"]'));
    exportAllDataMenu = this.subMenu.element(by.cssContainingText('span.dx-menu-item-text','Export all data'));
    exportSelectedRowsMenu = this.subMenu.element(by.cssContainingText('span.dx-menu-item-text','Export selected rows'));

    getAllSelectRowCheckboxes(): any { return this.pricedItemsDataTable.all(by.css('div[class^="dx-select-checkbox"]')) }
    getAllColumnsInARow(row): ElementArrayFinder { return this.allRowsInPricedItemsDataTable.get(row).all(by.tagName('td')) };

    selectSelectAllRowsCheckbox(): void {
        this.selectAllCheckbox.click();
    }

    clickExportButton() : void {
        this.exportButton.click();
        browserWaitUntilVisibilityOf(this.subMenu,1000);
    }

    isSubMenuDisplayed() : promise.Promise<boolean> {
        return this.subMenu.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false;
        })

    }

    getErrorMessageText(): promise.Promise<string> {
        return this.invalidValueErrorMessage.getText();
    }

    clickGridInputbox(): any {
        this.gridEditInputBox.click();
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

    clearGridUsingBackspace(row, colDataTest): void {
        this.getRequiredCellValue(row, colDataTest).then((existingText) => {
            this.clickRequiredCell(row, colDataTest);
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

    selectSelectRowCheckbox(row): void {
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

    getAllCellValuesForRow(row): promise.Promise<string[]> {
        return this.getAllColumnsInARow(row).then((allColumns) => {
            const allCellValues = [];
            for (let i = 0; i < allColumns.length; i++) {
                const colDataTestTagCellValuePair = {};

                allColumns[i].getText().then((cellValue) => {
                    allColumns[i].element(by.tagName('span')).getAttribute("data-test").then((dataTestTag) => {
                        colDataTestTagCellValuePair[dataTestTag] = cellValue
                    })
                })
                allCellValues.push(colDataTestTagCellValuePair);
            }
            return allCellValues;
        })
    }

    getRequiredCell(row, colNameDataTest: string): ElementArrayFinder {
        return this.getAllColumnsInARow(row).filter((column) => {
            return column.element(by.tagName('span')).getAttribute("data-test").then((requiredCol) => {
                return requiredCol === colNameDataTest;
            });
        })
    }

    getRequiredCellValue(row, colNameDataTest: string): promise.Promise<string> {
        return this.getRequiredCell(row, colNameDataTest).then((requiredeCell) => {
            return requiredeCell[0].getText().then((cellValue) => {
                return cellValue;
            });
        })

    }

    clickRequiredCell(row, colNameDataTest: string): void {
        this.getRequiredCell(row, colNameDataTest).then((requiredCell) => {
            requiredCell[0].click();
        })
    }

    enterNewValueInGridCell(row, colNameDataTest: string, newValue): void {
        this.gridEditInputBox.isDisplayed().then(() => {
        }, () => {
            this.clickRequiredCell(row, colNameDataTest);
            browserWaitUntilVisibilityOf(this.gridEditInputBox, 1000);
        });
        this.gridEditInputBox.clear();
        this.gridEditInputBox.sendKeys(newValue + protractor.Key.ENTER);
    } 

    getNumberOfMaterailImages() : promise.Promise<number> { 
        return this.allMaterialImages.count();
    }

    getAllMaterialImages() : promise.Promise<string[]> {
        return this.getNumberOfMaterailImages().then((noOfImages)=>{
            const allMaterialImages: string[] = [];
            for(let i=0; i<noOfImages; i++){
                this.allMaterialImages.get(i).getAttribute('src').then((materialImageUrl)=>{
                    allMaterialImages.push(materialImageUrl);
                })
            }
            return allMaterialImages;
        })
    }

    isGridCellEditable(row, colNameDataTest: string): promise.Promise<boolean> {
        this.clickRequiredCell(row, colNameDataTest);
        return this.gridEditInputBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false
        })
    }

    clickOutsideOfGridCell(): void {
        this.getAllColumnsInARow(0).then((allColumns) => {
            allColumns[1].click();
        })
        browserWaitUntilInvisibilityOf(this.gridEditInputBox, 1000)
    }
}