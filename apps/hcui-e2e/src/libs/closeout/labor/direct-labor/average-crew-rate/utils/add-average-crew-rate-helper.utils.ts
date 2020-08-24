import { CloseoutDirectLaborAverageCrewRatePage, AverageCrewRateUSGridColumns, AverageCrewRateUKGridColumns } from "../pages/closeout-direct-labor-average-crew-rate.page";
import { browser } from "protractor";
import { CloseoutDirectLaborPage, RateTables } from "../../pages/closeout-direct-labor.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common/utils/browser-wait-helper.util";

const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();
const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

export async function addAverageCrewRate(rowNumber: number, data: any): Promise<void> {
    await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
    await browserWaitUntilVisibilityOf(closeoutDirectLaborAverageCrewRatePage.gridElement, 5000);

    switch (browser.params.login.region) {
        case 'UK':
            await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(rowNumber,
                [AverageCrewRateUKGridColumns.Cost],
                [data.Cost]);
            break;
        case 'US':
            await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(rowNumber,
                [AverageCrewRateUSGridColumns.Cost, AverageCrewRateUSGridColumns.Burden, AverageCrewRateUSGridColumns.Fringe],
                [data.Cost, data.Burden, data.Fringe]);
            break;
    }
    await browser.sleep(1000);
}