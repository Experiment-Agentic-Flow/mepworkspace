import { ElementArrayFinder, ElementFinder } from "protractor";
import { SearchAndCreateNewItemPopUpPage } from "../../takeoff-ticksheet/pages/searchAndCreateNewItemPopUp.page";

export enum Grids {
    "ContentSearchGrid" = "ContentSearchGrid",
}

export const GridColumns = {
    ContentSearchGridColumns: {
        CatalogueNumber: "catalogueNumber",
        Description: "description",
        Size: 'size',
        Finish: "finish",
        Price: "price",
        Per: "per"
    },
}

const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();
export class GridsPage {
    private getGridCell(grid: Grids, rowNumber: number, column): ElementFinder {
        if (grid === Grids.ContentSearchGrid) {
            return searchAndCreateNewItemPopUpPage.getGridCell(rowNumber, column);
        }
    }

    private async getNumberOfAllDataRows(grid: Grids): Promise<number> {
        if (grid === Grids.ContentSearchGrid) {
            return await searchAndCreateNewItemPopUpPage.allDataRows.count();
        }
    }

    async getAllColumnNames(grid: Grids): Promise<string[]> {
        let allColumnsInHeaderRow: ElementArrayFinder;

        if (grid === Grids.ContentSearchGrid) {
            allColumnsInHeaderRow = searchAndCreateNewItemPopUpPage.allColumnsInHeaderRow;
        }

        const columnNames: string[] = [];
        for (let i = 0; i <= await allColumnsInHeaderRow.count() - 1; i++) {
            const columnName = await allColumnsInHeaderRow.get(i).getText();
            columnNames.push(columnName);
        }
        return columnNames;
    }

    async getRequiredColumnValueForAllRows(grid: Grids, column): Promise<string[]> {
        const requiredColumnValueForAllRows: string[] = [];
        let noOfAllDataRows = 0;

        noOfAllDataRows = await this.getNumberOfAllDataRows(grid);

        for (let rowNumber = 0; rowNumber <= noOfAllDataRows - 1; rowNumber++) {
            requiredColumnValueForAllRows.push(await this.getGridCell(grid, rowNumber, column).getText());
        }

        return requiredColumnValueForAllRows;
    }
}
