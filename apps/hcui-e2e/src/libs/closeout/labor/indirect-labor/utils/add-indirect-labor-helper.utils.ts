import { browser } from "protractor";
import { CloseoutIndirectLaborPage } from "../pages/closeout-indirect-labor.page";

export async function addIndirectLabor(indirectLaborData: any){
    const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
    switch (browser.params.login.region) {
        case 'UK':
            await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.Description,
                indirectLaborData.Hours,
                indirectLaborData.Cost);
            break;
        case 'US':
            await closeoutIndirectLaborPage.grid.addNewRow(indirectLaborData.Description,
                indirectLaborData.Hours,
                indirectLaborData.Cost,
                indirectLaborData.Burden,
                indirectLaborData.Fringe);
            break;
    }
    await browser.sleep(1000);
}



