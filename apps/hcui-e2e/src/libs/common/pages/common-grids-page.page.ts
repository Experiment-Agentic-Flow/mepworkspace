import { by, ElementFinder, browser, ElementArrayFinder, protractor } from "protractor";
import { formatNumber } from "@angular/common";

export class CommonGridsPage {
    private grid;
    public columns: {};
    private addButton;
    private gridId;
    private deleteButtonId

    constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
        this.gridId = gridId;
        this.grid = browser.element(by.id('' + gridId));
        this.columns = columns;
        this.addButton = browser.element(by.id('' + addButtonId));
        this.deleteButtonId = deleteButtonId;
    }

    commonGridsPage: CommonGridsPage;

    //element finders
    private getGridCell(rowNumber: number, column): ElementFinder {
        return this.grid.all(by.css('[data-test-field="' + column + '"]')).get(rowNumber);
    }

    private getAllDataRowsInGrid(): ElementArrayFinder {
        return this.grid.all(by.css('tr[class^="dx-row dx-data-row"]'));
    }

    private getRequiredRow(rowNumber: number): ElementFinder { return this.getAllDataRowsInGrid().get(rowNumber); }
    private getColumnIndex(column): number {
        return Object.keys(this.columns).map(key => this.columns[key]).indexOf(column);
    }
    private getGridCellInputBox(rowNumber: number, column): ElementFinder {
        const columnNumber = this.getColumnIndex(column);
        return this.getRequiredRow(rowNumber).all(by.tagName('td')).get(columnNumber).element(by.css('[class^="dx-show-invalid-badge"]')).element(by.css('input[class="dx-texteditor-input"]'));
    }
    private getDeleteButton(rowNumber: number): ElementFinder {
        return this.getRequiredRow(rowNumber).element(by.id(''+this.deleteButtonId));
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
        await this.getGridCellInputBox(rowNumber, column).sendKeys(value);
    }

    async tabToNextCell(rowNumber: number, column): Promise<void> {
        await this.getGridCellInputBox(rowNumber, column).sendKeys(protractor.Key.TAB);
    }

    async acceptNewGridValueUsingEnterKey(rowNumber: number, column): Promise<void> {
        await this.getGridCellInputBox(rowNumber, column).sendKeys(protractor.Key.ENTER);
    }

    //adding, deleteing rows 
    async addNewRow(values: string[]): Promise<void> {
        await this.addButton.click();
        const keys = Object.keys(this.columns);

        for (let i = 0, colNumber = 0; i <= values.length - 1; i++, colNumber++) {
            await this.enterNewValueInGridCell(0, this.columns[keys[colNumber]], values[i]);
            if (i === values.length - 1) {
                await this.acceptNewGridValueUsingEnterKey(0, this.columns[keys[colNumber]]);
            } else {
                await this.tabToNextCell(0, this.columns[keys[colNumber]]);
            }
            if (this.columns[keys[colNumber]] === 'rentalRate' || this.columns[keys[colNumber]] === 'markup') {
                colNumber++;
            }
        }
    }

    async addMultipleRows(noOfRows: number, values: string[][]): Promise<void> {
        for (let i = 0; i <= noOfRows - 1; i++) {
            await this.addNewRow(values[i]);
        }
    }

    async deleteRow(rowNumber: number): Promise<void> {
        await this.getDeleteButton(rowNumber).click();
    }

    async deleteMultipleRows(rowNumbers: number[]): Promise<void> {
        let noOfRowsDeleted = 0;

        for (let i = 0; i <= rowNumbers.length - 1; i++) {
          await this.deleteRow(rowNumbers[i-noOfRowsDeleted]);
          noOfRowsDeleted++;
        }
    }

    //validation functions
    async getNumberOfAllDataRows(): Promise<number> {
        return this.getAllDataRowsInGrid().count();
    }

    async getValueInGridCell(rowNumber: number, column): Promise<string> {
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

    //grid calculation functions 
    async calculateSubTotal(rowNumber: number): Promise<string> {
        let subTotal = 1;

        switch (this.gridId) {
            case 'gridRentalEquipment':
                let rentalLength;
                switch (browser.params.login.region) {
                    case 'UK':
                        rentalLength = await this.getValueInGridCell(rowNumber, this.columns["Duration"]);
                        break;
                    case 'US':
                        rentalLength = await this.getValueInGridCell(rowNumber, this.columns["RentalLength"]);
                        break;
                }
                const quantity = await this.getValueInGridCell(rowNumber, this.columns["Quantity"]);
                const rentalRate = await this.getValueInGridCell(rowNumber, this.columns["RentalRate"]);

                subTotal = parseFloat(quantity.replace(',', '')) * parseFloat(rentalRate.replace(',', '')) * parseFloat(rentalLength.replace(',', ''));
                break;
        }

        return formatNumber(subTotal, '' + browser.params.login.browserLocale, '1.2-2');
    }

    async calculateTotal(rowNumber: number): Promise<string> {
        const subTotal = await this.getValueInGridCell(rowNumber, this.columns["SubTotal"]);
        const columnValue = [];
        let columns = [];
        let appliedValue;
        let newTotal;

        switch (this.gridId) {
            case 'gridRentalEquipment':
                switch (browser.params.login.region) {
                    case 'UK':
                        columnValue[0] = await this.getValueInGridCell(rowNumber, this.columns["Markup"]);
                        appliedValue = (parseFloat(subTotal.replace(',', '')) * parseFloat(columnValue[0].replace(',', ''))) / 100;
                        newTotal = parseFloat(subTotal.replace(',', '')) + appliedValue;
                        break;
                    case 'US':
                        columnValue[0] = await this.getValueInGridCell(rowNumber, this.columns["Tax"]);
                        appliedValue = (parseFloat(subTotal.replace(',', '')) * parseFloat(columnValue[0].replace(',', ''))) / 100;
                        newTotal = parseFloat(subTotal.replace(',', '')) + appliedValue;

                        columns = [this.columns["Overhead"], this.columns["Markup"]]
                        for (let coloNumber = 0; coloNumber <= columns.length - 1; coloNumber++) {
                            columnValue[coloNumber] = await this.getValueInGridCell(rowNumber, columns[coloNumber]);
                            appliedValue = newTotal * parseFloat(columnValue[coloNumber].replace(',', '')) / 100;
                            newTotal = newTotal + appliedValue;
                        }
                        break;
                }
                break;
        }
        return formatNumber(newTotal, '' + browser.params.login.browserLocale, '1.2-2');
    }

    async calculateTotalCost(): Promise<string> {
        let totalCost = 0;
        const noOfRows = await this.getNumberOfAllDataRows();
        for (let rowNumber = 0; rowNumber <= noOfRows - 1; rowNumber++) {
            const rowTotal = await this.getValueInGridCell(rowNumber, this.columns["Total"]);
            totalCost = parseFloat(rowTotal.replace(',', '')) + totalCost;
        }
        return formatNumber(totalCost, '' + browser.params.login.browserLocale, '1.2-2');
    }

    async calculateProjectTotal(totalCost: string, projectTotal: string): Promise<string> {
        const expectedProjectTotal = parseFloat(projectTotal.replace(',','').replace(browser.params.login.currency,'')) + parseFloat(totalCost.replace(',','').replace(browser.params.login.currency,''));
        console.log(expectedProjectTotal)
        return formatNumber(expectedProjectTotal, '' + browser.params.login.browserLocale, '1.2-2');
    }
}

