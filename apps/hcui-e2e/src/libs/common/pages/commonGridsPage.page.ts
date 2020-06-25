import { element, by, ElementFinder, browser, ElementArrayFinder, protractor } from "protractor";
import { CloseoutRentalEquipmentPage } from "../../closeout/pages/closeout-rental-equipment.page";
export enum Grids {
    "CloseoutRentalEquipmentGrid" = "gridRentalEquipment",
}

export const GridColumns = {
    USRentalEquipmentGridColumns: {
        Description: "equipment",
        Quantity: "quantity",
        RentalLength: "rentalLength",
        RateType: "rateType",
        RentalRate: "rentalRate",
        SubTotal: "initialTotal",
        Tax: "tax",
        Overhead: "overhead",
        Markup: "markup",
        Total: "adjustedTotal",
    },
    UKRentalEquipmentGridColumns: {
        Description: "equipment",
        Quantity: "quantity",
        Duration: "rentalLength",
        RateType: "rateType",
        RentalRate: "rentalRate",
        SubTotal: "initialTotal",
        Markup: "markup",
        Total: "adjustedTotal",
    }
}

export class CommonGridsPage {
    private getGrid(grid: Grids): ElementFinder {
        return browser.element(by.id('' + grid))
    }

    private getGridCell(grid: Grids, rowNumber: number, column): ElementFinder {
        return this.getGrid(grid).all(by.css('[data-test-field="' + column + '"]')).get(rowNumber);
    }

    private getAllDataRowsInGrid(grid: Grids): ElementArrayFinder {
        return this.getGrid(grid).all(by.css('tr[class^="dx-row dx-data-row"]'));
    }

    private getRequiredRow(grid: Grids, rowNumber: number): ElementFinder {
        return this.getAllDataRowsInGrid(grid).get(rowNumber);
    }

    private getColumnIndex(gridColumns, column): number {
        return Object.keys(gridColumns).map(key => gridColumns[key]).indexOf(column);
    }

    private getGridInputBox(grid: Grids, gridColumns, rowNumber: number, column): ElementFinder {
        const columnNumber = this.getColumnIndex(gridColumns, column);
        return this.getRequiredRow(grid, rowNumber).all(by.tagName('td')).get(columnNumber).element(by.css('input[class="dx-texteditor-input"]'));
    }

    private async isGridInputBoxDisplayed(grid: Grids, gridColumns, rowNumber: number, column): Promise<boolean> {
        return await this.getGridInputBox(grid, gridColumns, rowNumber, column).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async getNumberOfAllDataRows(grid: Grids): Promise<number> {
        return this.getAllDataRowsInGrid(grid).count();
    }

    async getValueInGridCell(grid: Grids, rowNumber: number, column): Promise<string> {
        return await this.getGridCell(grid, rowNumber, column).getText();
      }

    async getAllCellValuesForRow(grid: Grids, gridColumns, rowNumber: number): Promise<string[]> {
        const allCellValues = [];
        const keys = Object.keys(gridColumns);
        for (let i = 0; i <= keys.length - 1; i++) {
            const cellValue = await this.getGridCell(grid, rowNumber, gridColumns[keys[i]]).getText();
            allCellValues.push(cellValue);
        }
        return allCellValues;
    }

    async clickGridCell(grid: Grids, rowNumber: number, column): Promise<void> {
        await this.getGridCell(grid, rowNumber, column).click();
    }

    async enterNewValueInGridCell(grid: Grids, gridColumns, rowNumber: number, column, value: string): Promise<void> {
        const gridInputBoxDisplayed = await this.isGridInputBoxDisplayed(grid, gridColumns, rowNumber, column);
        if (gridInputBoxDisplayed === false) { 
            await this.clickGridCell(grid, rowNumber, column);
        }
        await this.getGridInputBox(grid, gridColumns, rowNumber, column).sendKeys(value);
    }

    async tabToNextCell(grid: Grids, gridColumns, rowNumber: number, column): Promise<void> {
        await this.getGridInputBox(grid, gridColumns, rowNumber, column).sendKeys(protractor.Key.TAB);
    }

    async acceptNewGridValueUsingEnterKey(grid: Grids, gridColumns, rowNumber: number, column): Promise<void> {
        await this.getGridInputBox(grid, gridColumns, rowNumber, column).sendKeys(protractor.Key.ENTER);
    }
}


