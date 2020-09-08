import { browser } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToSystemsPage, navigateToCloseoutPage } from "../../common/utils/navigation-helper.util";
import { addSystem } from "../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";
import { SecondaryNavigationPage } from "../../common/pages/secondary-navigation.page";
import { averageCrewRateData } from "../../closeout/labor/direct-labor/average-crew-rate/test-data/average-crew-rate-grid-data";
import { calculatedCrewRateData } from "../../closeout/labor/direct-labor/calculated-crew-rate/test-data/calculated-crew-rate-grid-data";
import { indirectLaborData } from "../../closeout/labor/indirect-labor/test-data/indirect-labor-grid-data";
import { addRentalEquipment } from "../../closeout/rental-equipment/utils/add-rental-equipment-helper.util";
import { rentalEquipmentData } from "../../closeout/rental-equipment/test-data/rental-rquipment-grid-data";
import { generalExpensesData } from "../../closeout/general-expenses/test-data/general-expenses-grid-data";
import { addGeneralExpenses } from "../../closeout/general-expenses/utils/add-general-expenses-helper.util";
import { addSubContractorGroupWithQuoteAndTaxes } from "../../closeout/sub-contractors/utils/add-edit-delete-subcontractor-quote-helper.util";
import { subContractorData } from "../../closeout/sub-contractors/test-data/sub-contractor-data";
import { addLabor } from "../../closeout/labor/utils/add-labor-helper.util";
import { CloseoutPage } from "../../closeout/pages/closeout.page";

describe('Spec02 - add takeoff and calculated crew rate tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('AddTakeoffAndCalculatedCrewRateTests');
    const systemsPage = new SystemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const closeoutPage = new CloseoutPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToSystemsPage();
                await addSystem('Chilled Water (Return)');
                await systemsPage.clickBeginTakeoffButton();
                await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
                await navigateToCloseoutPage();
                await addLabor(1, averageCrewRateData.USData1, 1, calculatedCrewRateData.USData1, indirectLaborData.USData4);
                await closeoutPage.clickRentalEquipmentTab();
                await addRentalEquipment(rentalEquipmentData.USData3);
                await closeoutPage.clickGeneralExpensesTab();
                await addGeneralExpenses(generalExpensesData.USData3);
                await closeoutPage.clickSubContractorsTab();
                await addSubContractorGroupWithQuoteAndTaxes(1, subContractorData.USData1);
                break;
        }
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that construction helmet is displayed on an empty estimate', async () => {
        
    })

})