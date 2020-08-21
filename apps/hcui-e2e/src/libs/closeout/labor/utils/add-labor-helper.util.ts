import { CloseoutDirectLaborPage, RateTables } from "../direct-labor/pages/closeout-direct-labor.page";
import { indirectLaborData } from "../indirect-labor/test-data/indirect-labor-grid-data";
import { browser } from "protractor";
import { CloseoutIndirectLaborPage } from "../indirect-labor/pages/closeout-indirect-labor.page";
import { CloseoutLaborPage } from "../pages/closeout-labor.page";
import { CloseoutPage } from "../../pages/closeout.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { CalculatedCrewRateUKGridColumns, CloseoutDirectLaborCalculatedCrewRatePage, CalculatedCrewRateUSGridColumns } from "../direct-labor/calculated-crew-rate/pages/closeout-direct-labor-calculated-crew-rate.page";
import { calculatedCrewRateData } from "../direct-labor/calculated-crew-rate/test-data/calculated-crew-rate-grid-data";
import { AverageCrewRateUSGridColumns, CloseoutDirectLaborAverageCrewRatePage, AverageCrewRateUKGridColumns } from "../direct-labor/average-crew-rate/pages/closeout-direct-labor-average-crew-rate.page";
import { averageCrewRateData } from "../direct-labor/average-crew-rate/test-data/average-crew-rate-grid-data";

export async function addLabor(): Promise<void> {
    const closeoutPage = new CloseoutPage();
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
    const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();
    const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();

    switch (browser.params.login.region) {
        case 'US':
            await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
            await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                [AverageCrewRateUSGridColumns.Cost, AverageCrewRateUSGridColumns.Burden, AverageCrewRateUSGridColumns.Fringe],
                [averageCrewRateData.USData1.Cost, averageCrewRateData.USData1.Burden, averageCrewRateData.USData1.Fringe]);

            await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
            await browser.sleep(1000);
            await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
                [calculatedCrewRateData.USData1.Quantity, calculatedCrewRateData.USData1.Cost, calculatedCrewRateData.USData1.Burden, calculatedCrewRateData.USData1.Fringe]);
            await browser.sleep(1000);

            await closeoutPage.clickLaborTab();
            await closeoutLaborPage.startOrReviewIndirectLabor();
            await browser.sleep(1000);
            await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.USData4.Description,
                indirectLaborData.USData4.Hours,
                indirectLaborData.USData4.Cost,
                indirectLaborData.USData4.Burden,
                indirectLaborData.USData4.Fringe);
            await browser.sleep(1000);
            break;
        case 'UK':
            await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
            await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                [AverageCrewRateUKGridColumns.Cost],
                [averageCrewRateData.UKData1.Cost]);

            await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
            await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
                [calculatedCrewRateData.UKData1.Quantity, calculatedCrewRateData.UKData1.Cost]);

            await closeoutPage.clickLaborTab();
            await closeoutLaborPage.startOrReviewIndirectLabor();
            await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.UKData4.Description,
                indirectLaborData.UKData4.Hours,
                indirectLaborData.UKData4.Cost);
            break;
    }
}