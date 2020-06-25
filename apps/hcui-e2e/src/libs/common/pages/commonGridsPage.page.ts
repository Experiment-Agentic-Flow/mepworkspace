import { by, ElementFinder, browser, ElementArrayFinder, protractor } from "protractor";

export enum Grids {
    "CloseoutRentalEquipmentGrid" = "gridRentalEquipment",
}



export class CommonGridsPage<T> {
    private grid;
    public columns: T;

    constructor(gridId, columns) {
        this.grid = browser.element(by.id('' + gridId));
        this.columns = columns;
    }

    private getGridCell(rowNumber: number, column): ElementFinder {
        return this.grid.all(by.css('[data-test-field="' + column + '"]')).get(rowNumber);
    }

    private getAllDataRowsInGrid(): ElementArrayFinder {
        return this.grid.all(by.css('tr[class^="dx-row dx-data-row"]'));
    }

    private getGridCellInputBox(rowNumber: number, column): ElementFinder {
        return this.grid.getGridCell(rowNumber, column).element(by.css('input[class="dx-texteditor-input"]'));
    }

    private async isGridInputBoxDisplayed(rowNumber: number, column): Promise<boolean> {
        return await this.grid.getGridCellInputBox(rowNumber, column).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async addNewRow(values: string[]): Promise<void> {
        const keys = Object.keys(this.columns);

        for (let i = 0, colIndex = 0; i <= values.length - 1; i++, colIndex++) {
            await this.enterNewValueInGridCell(0, keys[i], values[i]);
            if (i === values.length - 1) {
                await this.acceptNewGridValueUsingEnterKey(0, keys[i]);
            } else {
                await this.tabToNextCell(0, keys[i]);
            }
        }
    }

    async addMultipleRows(noOfRows: number, values: string[][]): Promise<void> {
        for (let i = 0; i <= noOfRows - 1; i++) {
            await this.addNewRow(values[i]);
        }
    }

    async getNumberOfAllDataRows(): Promise<number> {
        return this.getAllDataRowsInGrid().count();
    }

    async getValueInGridCell(rowNumber: number, column): Promise<string> {
        return await this.getGridCell(rowNumber, column).getText();
    }

    async getAllCellValuesForRow(gridColumns, rowNumber: number): Promise<string[]> {
        const allCellValues = [];
        const keys = Object.keys(gridColumns);
        for (let i = 0; i <= keys.length - 1; i++) {
            const cellValue = await this.getGridCell(rowNumber, gridColumns[keys[i]]).getText();
            allCellValues.push(cellValue);
        }
        return allCellValues;
    }

    async clickGridCell(rowNumber: number, column): Promise<void> {
        await this.getGridCell(rowNumber, column).click();
    }

    async enterNewValueInGridCell(rowNumber: number, column, value: string): Promise<void> {
        const gridInputBoxDisplayed = await this.isGridInputBoxDisplayed(rowNumber, column);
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
}


