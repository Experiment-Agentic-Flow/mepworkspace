import { browser, by, element } from 'protractor/built';
import { CommonGridsPage } from '../../../../../common/pages/common-grids.page';

export enum UKGridColumns {
    Cost = "cost",
}
export enum USGridColumns {
    Cost = "cost",
    Burden = "burden",
    Fringe = "fringe",
    Total = "total",
    Quantity = "quantity",
}
export class AverageCrewRateGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
        super(gridId, columns, addButtonId, deleteButtonId)
    }
}

export class CloseoutDirectLaborAverageCrewRatePage {
    get grid(): AverageCrewRateGrid {
        let averageCrewRateGrid;
        if (browser.params.login.region === "UK") {
            averageCrewRateGrid = new AverageCrewRateGrid('gridContainerGlobalFactor', UKGridColumns, '', '');
        }
        else {
            averageCrewRateGrid = new AverageCrewRateGrid('gridContainerGlobalFactor', USGridColumns, '', '');
        }
        return averageCrewRateGrid;
    }
}; 