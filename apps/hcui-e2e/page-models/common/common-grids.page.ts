import { by, ElementFinder, browser, ElementArrayFinder, protractor, element } from "protractor";
import * as webdriver from 'selenium-webdriver';
import { EventHandler } from "../../common/handlers/event-handler";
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

    eventHandler = new EventHandler();
    //element finders
    private getGridCell(rowNumber: number, column: string): ElementFinder {
        const rowIndex = rowNumber - 1;
        return this.grid.all(by.css('[data-test-field="' + column + '"]')).get(rowIndex);
    }

    public getAllDataRowsInGrid(): ElementArrayFinder {
        return this.grid.all(by.css('tr[class^="dx-row dx-data-row"]'));
    }

    public getFreespaceRow(): ElementFinder{
        return this.grid.element(by.css('tr[class^="dx-row dx-freespace-row"]')); 
    }

    private getRequiredRow(rowNumber: number): ElementFinder {
        const rowIndex = rowNumber - 1;
        return this.getAllDataRowsInGrid().get(rowIndex);
    }
    private getColumnIndex(column: string): number {
        return Object.keys(this.columns).map(key => this.columns[key]).indexOf(column);
    }

    private getSizeColumn(): ElementFinder {
        return this.grid.all(by.css('[data-test-field="sizeString"]')).first();
    }

    private getGridCellInputBox(rowNumber: number, column): ElementFinder {
        const columnNumber = this.getColumnIndex(column);
        return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(columnNumber).element(by.css('[class^="dx-show-invalid-badge"]')).element(by.css('input[class="dx-texteditor-input"]'));
    }
    private getDeleteButton(rowNumber: number): ElementFinder {
        return this.getRequiredRow(rowNumber).element(by.id('' + this.deleteButtonId));
    }

    private getFirstGroupHeaderRow(): ElementFinder {
        return this.grid.all(by.className("dx-row dx-column-lines dx-group-row")).first();
    }

    private getAllSelectRowCheckboxes(): ElementArrayFinder { return this.grid.all(by.css('div[class^="dx-select-checkbox"]')) }

    //grid cell functions
    private async isGridCellInputBoxDisplayed(rowNumber: number, column): Promise<boolean> {
        return await this.getGridCellInputBox(rowNumber, column).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickGridCell(rowNumber: number, column): Promise<void> {
        await this.eventHandler.Click(this.getGridCell(rowNumber, column));
    }

    async clickFreespaceRow(): Promise<void> {
        await this.eventHandler.Click(this.getFreespaceRow());
    }

    async enterNewValueInGridCell(rowNumber: number, column, value: string, keyToAccept: string): Promise<void> {
        const gridInputBoxDisplayed = await this.isGridCellInputBoxDisplayed(rowNumber, column);

        if (gridInputBoxDisplayed === false) {
            await this.clickGridCell(rowNumber, column);
        }
        await this.eventHandler.sendKeys(value.replace(',', '') + keyToAccept, this.getGridCellInputBox(rowNumber, column));
    }

    async tabToNextCell(rowNumber: number, column): Promise<void> {
        await this.eventHandler.sendKeys(protractor.Key.TAB, this.getGridCellInputBox(rowNumber, column));
    }

    async acceptNewGridValueUsingEnterKey(rowNumber: number, column): Promise<void> {
        await this.eventHandler.sendKeys(protractor.Key.ENTER, this.getGridCellInputBox(rowNumber, column));
    }

    async enterNewVaueInMultipleGridCells(rowNumber: number, columns: string[], values: string[]): Promise<void> {
        for (let i = 0; i <= columns.length - 1; i++) {
            if (i === values.length - 1) {
                await this.enterNewValueInGridCell(rowNumber, columns[i], values[i], protractor.Key.ENTER);
            } else {
                await this.enterNewValueInGridCell(rowNumber, columns[i], values[i], protractor.Key.TAB);
            }
        }
    }

    //adding, deleteing, selecting row
    async selectRow(rowNumber: number): Promise<void> {
        await this.eventHandler.Click(this.getRequiredRow(rowNumber));
    }

    async addNewRow(values: string[], readOnlyColumns: string[]): Promise<void> {
        await this.eventHandler.Click(this.addButton);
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
        await this.eventHandler.Click(this.getDeleteButton(rowNumber));
    }

    async selectRows(...rowIndexes): Promise<void> {
        for (let i = 1; i <= rowIndexes.length; i++) {
            const allCheckboxes = await this.getAllSelectRowCheckboxes();
            await browser.executeScript('arguments[0].scrollIntoView()', allCheckboxes[rowIndexes[i - 1]]);
            await this.eventHandler.Click(allCheckboxes[rowIndexes[i - 1]]);
        }
    }




    //validation functions
    async getNumberOfAllDataRows(): Promise<number> {
        return this.getAllDataRowsInGrid().count();
    }

    async getNumberOfAllGroupHeaderRows(): Promise<number> {
        return await this.grid.all(by.className("dx-row dx-column-lines dx-group-row")).count();
    }

    async getValueInGridCell(rowNumber: number, column: string): Promise<string> {
        return await this.getGridCell(rowNumber, column).getText();
    }

    async getAllCellValuesForRow(rowNumber: number): Promise<string[]> {
        //await new BrowserWaitHelper().BrowserWaitUntilVisibilityOf(this.getAllDataRowsInGrid().get(rowNumber), 10000);
        const allCellValues = [];
        const keys = Object.keys(this.columns);
        for (let i = 0; i <= keys.length - 1; i++) {
            await browser.executeScript('arguments[0].scrollIntoView()', this.getGridCell(rowNumber, this.columns[keys[i]]));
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

