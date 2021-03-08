import { by, ElementFinder, browser, ElementArrayFinder, protractor } from "protractor";
import * as webdriver from 'selenium-webdriver';
import { BrowserWaitHelper } from "../../common/helpers/common/browser-wait.helper";
import { BrowserWait } from "../../common/resources/errors/errors.resources.json";

export class CommonGridsPage {
    private grid;
    public columns: {};
    private addButton?;
    public gridId;
    private deleteButtonId?;

    constructor(gridId: string, columns: {}, addButtonId?: string, deleteButtonId?: string) {
        this.gridId = gridId;
        this.grid = browser.element(by.id('' + gridId));
        this.columns = columns;
        this.addButton = browser.element(by.id('' + addButtonId));
        this.deleteButtonId = deleteButtonId;
    }

    //element finders
    private getGridCell(rowNumber: number, column: string): ElementFinder {
        const rowIndex = rowNumber - 1;
        return this.grid.all(by.css('[data-test-field="' + column + '"]')).get(rowIndex);
    }

    public getAllDataRowsInGrid(): ElementArrayFinder {
        return this.grid.all(by.css('tr[class^="dx-row dx-data-row"]'));
    }

    private getRequiredRow(rowNumber: number): ElementFinder {
        const rowIndex = rowNumber - 1;
        return this.getAllDataRowsInGrid().get(rowIndex);
    }
    private getColumnIndex(column: string): number {
        return Object.keys(this.columns).map(key => this.columns[key]).indexOf(column);
    }
    private getGridCellInputBox(rowNumber: number, column): ElementFinder {
        const columnNumber = this.getColumnIndex(column);
        return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(columnNumber).element(by.css('[class^="dx-show-invalid-badge"]')).element(by.css('input[class="dx-texteditor-input"]'));
    }
    private getDeleteButton(rowNumber: number): ElementFinder {
        return this.getRequiredRow(rowNumber).element(by.id('' + this.deleteButtonId));
    }

    //grid cell functions
    private async isGridCellInputBoxDisplayed(rowNumber: number, column): Promise<boolean> {
        return await this.getGridCellInputBox(rowNumber, column).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickGridCell(rowNumber: number, column): Promise<void> {
        await this.getGridCell(rowNumber, column).click();
    }

    async enterNewValueInGridCell(rowNumber: number, column, value: string , keyToAccept: string): Promise<void> {
        const gridInputBoxDisplayed = await this.isGridCellInputBoxDisplayed(rowNumber, column);

        if (gridInputBoxDisplayed === false) {
            await this.clickGridCell(rowNumber, column);
        }
        await this.getGridCellInputBox(rowNumber, column).sendKeys(value.replace(',','')+keyToAccept);
    }

    async tabToNextCell(rowNumber: number, column): Promise<void> {
        await this.getGridCellInputBox(rowNumber, column).sendKeys(protractor.Key.TAB);
    }

    async acceptNewGridValueUsingEnterKey(rowNumber: number, column): Promise<void> {
        await this.getGridCellInputBox(rowNumber, column).sendKeys(protractor.Key.ENTER);
    }
    
    async enterNewVaueInMultipleGridCells(rowNumber: number, columns: string[], values: string[]): Promise<void> {
        for (let i = 0; i <= columns.length-1; i++) {
            if (i === values.length - 1) {
                await this.enterNewValueInGridCell(rowNumber, columns[i], values[i], protractor.Key.ENTER);
            } else {
                await this.enterNewValueInGridCell(rowNumber, columns[i], values[i], protractor.Key.TAB);
            }
        }
    }

    //adding, deleteing row
    async selectRow(rowNumber: number): Promise<void> {
        await this.getRequiredRow(rowNumber).click();
    }

    async addNewRow(values: string[], readOnlyColumns: string[]): Promise<void> {
        await this.addButton.click();
        const keys = Object.keys(this.columns);

        for (let i = 0, colNumber = 0; i <= values.length - 1; i++, colNumber++) { 
            if (i === values.length - 1) {
                await this.enterNewValueInGridCell(1, this.columns[keys[colNumber]], values[i], protractor.Key.ENTER);
            } else {
                await this.enterNewValueInGridCell(1, this.columns[keys[colNumber]], values[i], protractor.Key.TAB);
            }
            if (readOnlyColumns.includes(this.columns[keys[colNumber]])) {
                colNumber = colNumber + 1;
            }
        }
    }

    async deleteRow(rowNumber: number): Promise<void> {
        await this.getDeleteButton(rowNumber).click();
    }

    //validation functions
    async getNumberOfAllDataRows(): Promise<number> {
        return this.getAllDataRowsInGrid().count();
    }

    async getValueInGridCell(rowNumber: number, column: string): Promise<string> {
        return await this.getGridCell(rowNumber, column).getText();
    }

    async getAllCellValuesForRow(rowNumber: number): Promise<string[]> {
        //await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.getAllDataRowsInGrid().get(rowNumber), 10000);
        const allCellValues = [];
        const keys = Object.keys(this.columns);
        for (let i = 0; i <= keys.length - 1; i++) {
            const cellValue = await this.getGridCell(rowNumber, this.columns[keys[i]]).getText();
            allCellValues.push(cellValue);
        }
        return allCellValues;
    }

    async getColumnValueForAllRows(column: string): Promise<string[]> {
        const requiredColumnValueForAllRows: string[] = [];
        let noOfAllDataRows = 0;

        noOfAllDataRows = await this.getNumberOfAllDataRows();

        for (let rowNumber = 0; rowNumber <= noOfAllDataRows - 1; rowNumber++) {
            requiredColumnValueForAllRows.push(await this.getGridCell(rowNumber, column).getText());
        }

        return requiredColumnValueForAllRows;
    }
}

