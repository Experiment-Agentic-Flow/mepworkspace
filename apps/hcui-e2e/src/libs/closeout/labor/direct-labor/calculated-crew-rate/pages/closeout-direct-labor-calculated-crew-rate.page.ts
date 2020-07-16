import { browser, by, element } from 'protractor/built';
import { CommonGridsPage } from '../../../../../common/pages/common-grids.page';

// export class GridColumns {
//     static Description = "equipment";
//     static Quantity = "quantity";
//     static Cost = "cost";
// }

export enum UKGridColumns {
    Description = "equipment",
    Quantity = "quantity",
    Cost = "cost",
}
export enum USGridColumns {
    Description = "equipment",
    Quantity = "quantity",
    Cost = "cost",
    Burden = "burden",
    Fringe = "fringe",
    Total = "total",
}
export class CalculatedCrewRateGrid extends CommonGridsPage {
    constructor(gridId: string, columns: {}, addButtonId: string, deleteButtonId: string) {
        super(gridId, columns, addButtonId, deleteButtonId)
    }
}

export class CloseoutDirectLaborCalculatedCrewRatePage {
    get grid(): CalculatedCrewRateGrid {
        let calculatedCrewRateGrid;
        if (browser.params.login.region === "UK") {
            calculatedCrewRateGrid = new CalculatedCrewRateGrid('gridContainerCrewRate', UKGridColumns, '', '');
        }
        else {
            calculatedCrewRateGrid = new CalculatedCrewRateGrid('gridContainerCrewRate', USGridColumns, '', '');
        }
        return calculatedCrewRateGrid;
    }
}; 