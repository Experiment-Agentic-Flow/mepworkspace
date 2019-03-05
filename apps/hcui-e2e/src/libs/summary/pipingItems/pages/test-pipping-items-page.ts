import { browser, by, promise, protractor } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../../common/utils/browser-wait-helper.util';
import { element } from '@angular/core/src/render3';

export class PipingItemsPage {
    pipingItemsLink = browser.element(by.css('[data-test=piping-items-link]'));
    pipingItemsGrid = browser.element(by.id('piping-items-grid'));
    pipingItemsHeadersTable = this.pipingItemsGrid.element(by.className('dx-datagrid-headers dx-datagrid-nowrap'));
    allColumnsInPipingItemsGrid = this.pipingItemsHeadersTable.all(by.tagName('td'));
    allRowsInPipingItemsHeadersTable = this.pipingItemsHeadersTable.all(by.tagName('tr'));
    pipingItemsDataTable = browser.element(by.className('dx-datagrid-rowsview dx-datagrid-nowrap'));
    allRowsInPipingItemsDataTable = this.pipingItemsDataTable.all(by.tagName('tr'));
    gridEditInputBox = browser.element(by.css('input[id^="dx-col-"]'));
    selectAllCheckbox = this.pipingItemsHeadersTable.element(by.className('dx-checkbox-icon'));
    cancelChangesIcon = browser.element(by.css('div[title="Cancel changes"]'));
    invalidValueErrorMessage = browser.element(by.className('dx-invalid-message dx-invalid-message-always dx-datagrid-invalid-message dx-overlay dx-widget dx-visibility-change-handler'));

    getAllSelectRowCheckboxes(): any { return this.pipingItemsDataTable.all(by.css('div[class^="dx-select-checkbox dx-datagrid-checkbox-size dx-checkbox dx-widget"]')) }
    getAllColumnsInARow(row): any { return this.allRowsInPipingItemsDataTable.get(row).all(by.tagName('td')) };
    getMaterialColumn(row): any { return this.allRowsInPipingItemsDataTable.get(row).all(by.tagName('td')).get(2) }
    getMaterialImageTagForARow(row): any { return this.getMaterialColumn(row).element(by.tagName('img')) }

    selectSelectAllRowsCheckbox(): void {
        this.selectAllCheckbox.click();
    }

    isInvalidValueErrorMessageDisplayed(row, column): promise.Promise<boolean> {
        return this.getAllColumnsInARow(row).then((allColumns) => {
            allColumns[column].click();
            return this.invalidValueErrorMessage.isDisplayed().then(() => {
                return true;
            }, () => {
                return false
            })
        })
    }

    isCancelChangesIconDisplayed(row, column): promise.Promise<boolean> {
        return this.getAllColumnsInARow(row).then((allColumns) => {
            allColumns[column].click();
            return this.cancelChangesIcon.isDisplayed().then(() => {
                return true;
            }, () => {
                return false
            })
        })
    }

    clearGridUsingBackspace(row,column) : void {
        this.getAllColumnsInARow(row).then((allColumns)=>{
            allColumns[column].getText().then((existingText)=>{
                allColumns[column].click()
                for(let i=0; i<existingText.length; i++){
                    this.gridEditInputBox.sendKeys(protractor.Key.BACK_SPACE);
                }
                this.gridEditInputBox.sendKeys(protractor.Key.ENTER);
            })
        })
    }

    clickCancelChangesIcon(row,column) : void {
        return this.getAllColumnsInARow(row).then((allColumns)=>{
            allColumns[column].click();
            this.cancelChangesIcon.click();
        })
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

    getNumberOfRowsInPipingItemsHeadersTable(): promise.Promise<number> {
        return this.allRowsInPipingItemsHeadersTable.count();
    }

    getNumberOfColumnsInPipingItemsGrid(): promise.Promise<number> {
        return this.allColumnsInPipingItemsGrid.count();
    }

    getColumnHeadersInPipingItemsGrid(): promise.Promise<string[]> {
        return this.getNumberOfColumnsInPipingItemsGrid().then((numberOfColumns) => {
            const headers: string[] = [];
            for (let i = 0; i <= numberOfColumns - 1; i++) {
                this.allColumnsInPipingItemsGrid.get(i).getText().then((headerText) => {
                    headers.push(headerText);
                })
            }
            return headers;
        })
    }

    getNumberOfDisplayedRowsInPipingItemsDataTable(): promise.Promise<number> {
        return this.allRowsInPipingItemsDataTable.count().then((numberOfAllRows) => {
            let numberOfDisplayedRows = 0;
            for (let i = 0; i < numberOfAllRows - 1; i++) {
                if (this.allRowsInPipingItemsDataTable.get(i).isDisplayed()) numberOfDisplayedRows++;
                else numberOfDisplayedRows = numberOfDisplayedRows;
            }
            return numberOfDisplayedRows;
        })
    }

    getAllCellValuesForRow(row): promise.Promise<string[]> {
        return this.getAllColumnsInARow(row).then((allColumns) => {
            const allCellValuesInRequiredRow: string[][] = [];
            allColumns.forEach((column) => {
                column.getAttribute("data-test").then((colName)=>{
                    column.getText().then((cellText) => {
                        allCellValuesInRequiredRow.push(colName , cellText)
                    })
                })
            });            
            return allCellValuesInRequiredRow;
        })
    }

    getAllMaterialImages(): promise.Promise<string[]> {
        return this.getNumberOfDisplayedRowsInPipingItemsDataTable().then((noOfDisplayedRows) => {
            const allMaterialImages: string[] = [];
            for (let i = 0; i < noOfDisplayedRows; i++) {
                this.getMaterialImageTagForARow(i).getAttribute('src').then((materialImage) => {
                    allMaterialImages.push(materialImage);
                })
            }
            return allMaterialImages;
        })
    }

    isGridCellEditable(row, column): promise.Promise<boolean> {
        return this.getAllColumnsInARow(row).then((allColumns) => {
            allColumns[column].click();
            return this.gridEditInputBox.isDisplayed().then(() => {
                return true;
            }, () => {
                return false
            })
        })
    }

    enterNewValueInRowColumn(row, column : string, newValue): void {
        this.getAllColumnsInARow(row).then((allColumns) => {
            if(column === "Net Price") { 
                allColumns[9].click() 
            } 
            else if(column === "Discount Multiplier") { 
                allColumns[8].click()
            }
            browserWaitUntilVisibilityOf(this.gridEditInputBox, 1000);
            this.gridEditInputBox.clear();
            this.gridEditInputBox.sendKeys(newValue + protractor.Key.ENTER);
        })
    }

    clickOutsideOfGrdiCell() : void {
        this.getAllColumnsInARow(0).then((allColumns)=>{
            allColumns[1].click();
        })
    }
}