import { CloseoutDirectLaborCalculatedCrewRatePage, CalculatedCrewRateUSGridColumns, CalculatedCrewRateUKGridColumns } from "../pages/closeout-direct-labor-calculated-crew-rate.page";
import { browser } from "protractor";
import { SecondaryNavigationPage } from "../../../../../common/pages/secondary-navigation.page";
import { CloseoutDirectLaborPage, RateTables } from "../../pages/closeout-direct-labor.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common/utils/browser-wait-helper.util";

const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();
const secondaryNavigationPage = new SecondaryNavigationPage();
const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

export async function addCalculatedCrewRate(rowNumber: number, calculatedCrewRateData: any): Promise<void> {
    await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
    await browserWaitUntilVisibilityOf(closeoutDirectLaborCalculatedCrewRatePage.gridElement, 5000);
    
    switch (browser.params.login.region) {
        case 'UK':
            await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(rowNumber,
                [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
                [calculatedCrewRateData.Quantity, calculatedCrewRateData.Cost]);
            break;
        case 'US':
            await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(rowNumber,
                [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
                [calculatedCrewRateData.Quantity, calculatedCrewRateData.Cost, calculatedCrewRateData.Burden, calculatedCrewRateData.Fringe]);
            break;
    }
}
