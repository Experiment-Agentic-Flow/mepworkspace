import { browser, by, promise, protractor, ElementArrayFinder, ElementFinder } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from '../../../common/utils/browser-wait-helper.util';

export enum GridColumns {
    System = "system-value",
    Material = "material-value",
    ItemType = "item-type-value",
    ItemDescription = "item-description-value",
    Size = "size-value",
    Manufacturer = "manufacturer-value",
    Quantity = "quantity-value",
    Price = "price-value",
    DiscountMultiplier = "discount-multiplier-value",
    NetPrice = "net-price-value",
    Labor = "labor-hours-value",
    TotalPrice = "total-price-value",
    TotalLabor = "total-labor-value",
};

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
    allMaterialImages = browser.element.all(by.css('img[data-test="material-image"]'))

    getRequiredCell(row, gridColumn): ElementFinder { return this.pricedItemsDataTable.all(by.css('[data-test="' + gridColumn + '"]')).get(row) }
    getRequiredCellValue(row, gridColumn: GridColumns): promise.Promise<string> { return this.pricedItemsDataTable.all(by.css('[data-test="' + gridColumn + '"]')).get(row).getText() }
    getAllSelectRowCheckboxes(): any { return this.pricedItemsDataTable.all(by.css('div[class^="dx-select-checkbox"]')) }
    getAllColumnsInARow(row): ElementArrayFinder { return this.allRowsInPricedItemsDataTable.get(row).all(by.tagName('td')) };

    selectSelectAllRowsCheckbox(): void {
        this.selectAllCheckbox.click();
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
        return this.getAllColumnsInARow(row).then((allColumns)=>{
            const allCellValues = [];
            for(let i=1; i<allColumns.length-1; i++){
                Object.keys(GridColumns).forEach((key) => {
                    const columnValuePair = {};
                    this.getRequiredCellValue(row, GridColumns[key]).then((cellValue) => {
                        columnValuePair[key] = cellValue;
                        allCellValues.push(columnValuePair);
                    })  
               })
                return allCellValues;
            }                
        })
    }

    clickRequiredCell(row, colNameDataTest: string): void {
        this.getRequiredCell(row, colNameDataTest).click();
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