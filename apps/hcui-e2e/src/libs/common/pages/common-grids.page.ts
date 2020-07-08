import { by, ElementFinder, browser, ElementArrayFinder, protractor } from "protractor";
import { formatNumber } from "@angular/common";

export class CommonGridsPage {
    private grid;
    public columns: {};
    private addButton;
    public gridId;
    private deleteButtonId;

    constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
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

    private getAllDataRowsInGrid(): ElementArrayFinder {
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

    async enterNewValueInGridCell(rowNumber: number, column, value: string): Promise<void> {
        const gridInputBoxDisplayed = await this.isGridCellInputBoxDisplayed(rowNumber, column);

        if (gridInputBoxDisplayed === false) {
            await this.clickGridCell(rowNumber, column);
        }
        await this.getGridCellInputBox(rowNumber, column).sendKeys(value.replace(',',''));
    }

    async tabToNextCell(rowNumber: number, column): Promise<void> {
        await this.getGridCellInputBox(rowNumber, column).sendKeys(protractor.Key.TAB);
    }

    async acceptNewGridValueUsingEnterKey(rowNumber: number, column): Promise<void> {
        await this.getGridCellInputBox(rowNumber, column).sendKeys(protractor.Key.ENTER);
    }
    
    async enterNewVaueInMultipleGridCells(rowNumber: number, columns: string[], values: string[]): Promise<void> {
        for (let i = 0; i <= columns.length-1; i++) {
            await this.enterNewValueInGridCell(rowNumber, columns[i], values[i]);
            if (i === values.length - 1) {
                await this.acceptNewGridValueUsingEnterKey(rowNumber, columns[i]);
            } else {
                await this.tabToNextCell(rowNumber, columns[i]);
            }
        }
    }

    //adding, deleteing row
    async addNewRow(values: string[], readOnlyColumns: string[]): Promise<void> {
        await this.addButton.click();
        const keys = Object.keys(this.columns);

        for (let i = 0, colNumber = 0; i <= values.length - 1; i++, colNumber++) {
            await this.enterNewValueInGridCell(1, this.columns[keys[colNumber]], values[i]);
            if (i === values.length - 1) {
                await this.acceptNewGridValueUsingEnterKey(1, this.columns[keys[colNumber]]);
            } else {
                await this.tabToNextCell(1, this.columns[keys[colNumber]]);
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
        const allCellValues = [];
        const keys = Object.keys(this.columns);
        for (let i = 0; i <= keys.length - 1; i++) {
            const cellValue = await this.getGridCell(rowNumber, this.columns[keys[i]]).getText();
            allCellValues.push(cellValue);
        }
        return allCellValues;
    }

    //calculation functions
    async calculateTotalCost(totalColumn: string): Promise<string> {
        let totalCost = 0;
        const noOfRows = await this.getNumberOfAllDataRows();
        for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
            const rowTotal = await this.getValueInGridCell(rowNumber, totalColumn);
            totalCost = parseFloat(rowTotal.replace(',', '')) + totalCost;
        }
        return formatNumber(totalCost, '' + browser.params.login.browserLocale, '1.2-2');
    }

    async calculateInitialCost(subTotalColumn: string): Promise<string> {
        let initialCost = 0;
        const noOfRows = await this.getNumberOfAllDataRows();
        for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
            const rowSubTotal = await this.getValueInGridCell(rowNumber, subTotalColumn);
            initialCost = parseFloat(rowSubTotal.replace(',', '')) + initialCost;
        }
        return formatNumber(initialCost, '' + browser.params.login.browserLocale, '1.2-2');
    }

    async calculateProjectTotal(totalCost: string, projectTotal: string): Promise<string> {
        const expectedProjectTotal = parseFloat(projectTotal.replace(',', '').replace(browser.params.login.currency, '')) + parseFloat(totalCost.replace(',', '').replace(browser.params.login.currency, ''));
        return formatNumber(expectedProjectTotal, '' + browser.params.login.browserLocale, '1.2-2');
    }

}

