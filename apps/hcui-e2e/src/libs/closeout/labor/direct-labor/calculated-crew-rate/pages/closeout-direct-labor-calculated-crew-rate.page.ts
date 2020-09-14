import { browser, by, element } from 'protractor/built';
import { CommonGridsPage } from '../../../../../common/pages/common-grids.page';

export enum CalculatedCrewRateUKGridColumns {
    Description = "description",
    Quantity = "quantity",
    Cost = "cost",
}
export enum CalculatedCrewRateUSGridColumns {
    Description = "description",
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
    gridElement = element(by.id('gridContainerCrewRate'));

    get grid(): CalculatedCrewRateGrid {
        let calculatedCrewRateGrid;
        if (browser.params.login.region === "UK") {
            calculatedCrewRateGrid = new CalculatedCrewRateGrid('gridContainerCrewRate', CalculatedCrewRateUKGridColumns, '', '');
        }
        else {
            calculatedCrewRateGrid = new CalculatedCrewRateGrid('gridContainerCrewRate', CalculatedCrewRateUSGridColumns, '', '');
        }
        return calculatedCrewRateGrid;
    }
}; 