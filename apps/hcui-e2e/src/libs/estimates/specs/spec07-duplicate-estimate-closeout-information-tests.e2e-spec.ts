import { browser } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate, duplicateEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToScheduleItemsPage, navigateToSystemsPage, navigateToCloseoutPage } from "../../common/utils/navigation-helper.util";
import { addNewScheduleItem } from "../../estimate-setup/schedule-items/utils/add-edit-delete-schedule-item.util";
import { addSystem, assignSheduleListToSystem } from "../../systems/utils/add-system-helper.util";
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
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../src/libs/search/utils/search-helper.util";
import { commonTakeoffTestData } from "../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { DeselectOptions } from '../../../../src/libs/estimates/pages/duplicate-estimate-pop-up.page';

describe('Spec07 - Duplicate Estimate Closeout Information  - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('OriginalEstimateWithAllData');
    const duplicateEstimateName = generateUniqueName('DuplicateEstimateWithCloseoutInfo');
    const systemsPage = new SystemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const closeoutPage = new CloseoutPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToSystemsPage();
                await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);
                await addItemsToPicklist([commonTakeoffTestData.searchData.picklistitem], [commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
                await navigateToCloseoutPage();
                await addLabor(1, averageCrewRateData.UKData1, 1, calculatedCrewRateData.UKData1, indirectLaborData.UKData4);
                await closeoutPage.clickRentalEquipmentTab();
                await addRentalEquipment(rentalEquipmentData.UKData3);
                await closeoutPage.clickGeneralExpensesTab();
                await addGeneralExpenses(generalExpensesData.UKData3);
                await closeoutPage.clickSubContractorsTab();
                await addSubContractorGroupWithQuoteAndTaxes(1, subContractorData.UKData1);
                await secondaryNavigationPage.clickEstimateLink(estimateName);
                await duplicateEstimate(estimateName, duplicateEstimateName, [DeselectOptions.Systems]);
                await navigateToCloseoutPage();
            break;
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToScheduleItemsPage();
                await addNewScheduleItem(0, ['Item0', 'Description0', 'Pipe', '450.000', '330.00', 'Count based']);
                await navigateToSystemsPage();
                await addSystem('Chilled Water (Return)');
                await assignSheduleListToSystem('Chilled Water (Return)', 'Pipe', true);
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
                await secondaryNavigationPage.clickEstimateLink(estimateName);
                await duplicateEstimate(estimateName, duplicateEstimateName, [DeselectOptions.ScheduleItems, DeselectOptions.Systems]);
                await navigateToCloseoutPage();
            break;
        }
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    })

    it('Test01 ensure that Closeout Information is copied in duplicated estimate', async () => {
        
    })

})