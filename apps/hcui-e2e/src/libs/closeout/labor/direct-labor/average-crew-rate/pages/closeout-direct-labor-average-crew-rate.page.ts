import { browser, by, element } from 'protractor/built';
import { CommonGridsPage } from '../../../../../common/pages/common-grids.page';

export enum AverageCrewRateUKGridColumns {
    Cost = "cost",
}
export enum AverageCrewRateUSGridColumns {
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
    gridElement = element(by.id('gridContainerGlobalFactor'));

    get grid(): AverageCrewRateGrid {
        let averageCrewRateGrid;
        if (browser.params.login.region === "UK") {
            averageCrewRateGrid = new AverageCrewRateGrid('gridContainerGlobalFactor', AverageCrewRateUKGridColumns, '', '');
        }
        else {
            averageCrewRateGrid = new AverageCrewRateGrid('gridContainerGlobalFactor', AverageCrewRateUSGridColumns, '', '');
        }
        return averageCrewRateGrid;
    }
}; 