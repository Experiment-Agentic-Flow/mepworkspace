import { ElementArrayFinder } from "protractor";
import { SearchAndCreateNewItemPopUpPage } from "../../takeoff-ticksheet/pages/searchAndCreateNewItemPopUp.page";

export enum Grids {
    "ContentSearchGrid" = "ContentSearchGrid",
}

export const GridColumns = {
    ContentSearchGridColumns: {
        Description: "description",
        CatalogueNumber: "catalogueNumber",
        Finish: "finish",
        Price: "price",
        Per: "per"
    },
}

const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();

export class GridsPage {
    async getAllColumnNames(grid: Grids): Promise<string[]> {
        let allColumnsInHeaderRow: ElementArrayFinder;

        if(grid === Grids.ContentSearchGrid){
            allColumnsInHeaderRow = searchAndCreateNewItemPopUpPage.allColumnsInHeaderRow;
        }

        const columnNames: string[] = [];
        for (let i = 0; i <= await allColumnsInHeaderRow.count() - 1; i++) {
            const columnName = await allColumnsInHeaderRow.get(i).getText();
            columnNames.push(columnName);
        }
        return columnNames;
    }
}