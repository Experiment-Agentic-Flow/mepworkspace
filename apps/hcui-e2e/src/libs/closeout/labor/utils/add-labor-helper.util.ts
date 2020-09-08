import { CloseoutLaborPage } from "../pages/closeout-labor.page";
import { addCalculatedCrewRate } from "../direct-labor/calculated-crew-rate/utils/add-calculated-crew-rate-helper.util";
import { addAverageCrewRate } from "../direct-labor/average-crew-rate/utils/add-average-crew-rate-helper.utils";
import { addIndirectLabor } from "../indirect-labor/utils/add-indirect-labor-helper.utils";
import { CloseoutPage } from "../../pages/closeout.page";
import { CloseoutDirectLaborPage, RateTables } from "../direct-labor/pages/closeout-direct-labor.page";

export async function addLabor(avgCrewRateRowNo: number, avgCrewRateData: any, calCrewRateRowNo: number, calCrewRateData: any, indirectLaborData: any): Promise<void> {
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutPage = new CloseoutPage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();

    await closeoutLaborPage.startOrReviewDirectLabor();
    await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable)
    await addAverageCrewRate(avgCrewRateRowNo, avgCrewRateData);

    await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
    await addCalculatedCrewRate(calCrewRateRowNo, calCrewRateData);

    await closeoutPage.clickLaborTab();
    await closeoutPage.clickIndirectLaborStartButton();
    await addIndirectLabor(indirectLaborData);
}