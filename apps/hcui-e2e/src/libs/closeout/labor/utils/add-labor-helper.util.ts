import { CloseoutLaborPage } from "../pages/closeout-labor.page";
import { addCalculatedCrewRate } from "../direct-labor/calculated-crew-rate/utils/add-calculated-crew-rate-helper.util";
import { addAverageCrewRate } from "../direct-labor/average-crew-rate/utils/add-average-crew-rate-helper.utils";
import { addIndirectLabor } from "../indirect-labor/utils/add-indirect-labor-helper.utils";
import { CloseoutPage } from "../../pages/closeout.page";

export async function addLabor(avgCrewRateRowNo: number, avgCrewRateData: any, calCrewRateRowNo: number, calCrewRateData: any, indirectLaborData: any): Promise<void> {
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutPage = new CloseoutPage();

    await closeoutLaborPage.startOrReviewDirectLabor();
    await addAverageCrewRate(avgCrewRateRowNo, avgCrewRateData);
    await addCalculatedCrewRate(calCrewRateRowNo, calCrewRateData);

    await closeoutPage.clickLaborTab();
    await closeoutPage.clickIndirectLaborStartButton();
    await addIndirectLabor(indirectLaborData);
}