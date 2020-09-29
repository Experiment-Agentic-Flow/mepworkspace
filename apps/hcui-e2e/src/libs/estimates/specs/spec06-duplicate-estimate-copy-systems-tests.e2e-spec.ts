import { browser } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate, duplicateEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToSystemsPage, navigateToCloseoutPage, navigateToEstimatesPage, navigateToScheduleItemsPage, navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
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
import { CloseoutLaborPage } from "../../../../src/libs/closeout/labor/pages/closeout-labor.page";
import { CloseoutDirectLaborPage } from "../../../../src/libs/closeout/labor/direct-labor/pages/closeout-direct-labor.page";
import { EstimatesPage } from "../../../../src/libs/estimates/pages/estimates.page";
import { addNewScheduleItem } from "../../../../src/libs/estimate-setup/schedule-items/utils/add-edit-delete-schedule-item.util";
import { EstimateSetupPage } from "../../../../src/libs/estimate-setup/pages/estimate-setup.page";
import { ScheduleItemsPage } from "../../../../src/libs/estimate-setup/schedule-items/pages/schedule-items.page";

describe('Spec06 - Duplicate Estimate Copy Systems Tests - region ' + browser.params.login.region, () => {
    const estimateName1 = generateUniqueName('estimate copysystems tests1');
    const duplicateestimateName1 = generateUniqueName('duplicateestimate copysystems tests1');
    const estimateName2 = generateUniqueName('estimate copysystems tests2');
    const duplicateestimateName2 = generateUniqueName('duplicateestimate copysystems tests2');
    const systemsPage = new SystemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const closeoutPage = new CloseoutPage();
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
    const estimatesPage = new EstimatesPage();
    const estimateSetUpPage = new EstimateSetupPage();
    const scheduleItemsPage = new ScheduleItemsPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                /*await createNewEstimate(estimateName1, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToSystemsPage();
                await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);
                await addItemsToPicklist([commonTakeoffTestData.searchData.picklistitem], [commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
                await navigateToCloseoutPage();
                await addLabor(1, averageCrewRateData.USData1, 1, calculatedCrewRateData.USData1, indirectLaborData.USData4);
                await closeoutPage.clickRentalEquipmentTab();
                await addRentalEquipment(rentalEquipmentData.USData3);
                await closeoutPage.clickGeneralExpensesTab();
                await addGeneralExpenses(generalExpensesData.USData3);
                await closeoutPage.clickSubContractorsTab();
                await addSubContractorGroupWithQuoteAndTaxes(1, subContractorData.USData1);
                await navigateToEstimatesPage();
                await createNewEstimate(estimateName2, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToEstimatesPage();
                await duplicateEstimate(estimateName1, duplicateestimateName1, [DeselectOptions.CloseoutInformation]);*/
                break;
            case 'US':
                await createNewEstimate(estimateName1, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToScheduleItemsPage();
                await addNewScheduleItem(0, ['Item0', 'Description0', 'Pipe', '450.000', '330.00', 'Count based']);
                await navigateToSystemsPage();
                await addSystem('Chilled Water (Return)');
                await assignSheduleListToSystem('Chilled Water (Return)', 'Pipe', true);
                await navigateToTicksheetPage();
                await addTakeoffItem('Copper, Type L, 95/5 Solder-Chilled Water (Return)', 'Type L Hard Copper Tube PE', '1-1/4', 145);
                await navigateToCloseoutPage();
                await addLabor(1, averageCrewRateData.USData1, 1, calculatedCrewRateData.USData1, indirectLaborData.USData4);
                await closeoutPage.clickRentalEquipmentTab();
                await addRentalEquipment(rentalEquipmentData.USData3);
                await closeoutPage.clickGeneralExpensesTab();
                await addGeneralExpenses(generalExpensesData.USData3);
                await closeoutPage.clickSubContractorsTab();
                await addSubContractorGroupWithQuoteAndTaxes(1, subContractorData.USData1);
                await navigateToEstimatesPage();
                await createNewEstimate(estimateName2, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await navigateToEstimatesPage();
                await duplicateEstimate(estimateName1, duplicateestimateName1, [DeselectOptions.ScheduleItems, DeselectOptions.CloseoutInformation]);
                break;
        }
        done();
    })

    afterAll(async (done) => {
        switch (browser.params.login.region) {
            case 'UK':
            break;
            case 'US':
                await deleteEstimate(estimateName1);
                await deleteEstimate(estimateName2);
                await deleteEstimate(duplicateestimateName1);
                await deleteEstimate(duplicateestimateName2);
            break;
        }
        done();
    })

    it('Test01 ensure schedule items are not copied to duplicate estimate', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                break;
            case 'US':
                await navigateToScheduleItemsPage();
                expect(await scheduleItemsPage.getNumberOfRows()).toEqual(1);
                break;
        }
    });
    it('Test02 ensure systems are copied to duplicate estimate', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                /*expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('Distribution Equipment');
                expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('UPS & Standby Power');
                expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('Earthing & Lightning Protection');
                expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('Circuit Breakers');
                expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('Switch & Fusegear');*/
                break;
            case 'US': {
                await navigateToSystemsPage();
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Copper, Type L, 95/5 Solder');
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Malleable Iron, Black, 150#, Thread');
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Carbon Steel, Std Wt, Groove');
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Carbon Steel, Std Wt, Butt Weld');
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Copper, Type L, Press');
                break;
            }
        }
    });
    it('Test03 ensure closeout information is not copied to duplicate estimate', async () => {
        switch (browser.params.login.region) {
            case 'UK':
            break;
            case 'US':
                await navigateToCloseoutPage();
                await closeoutLaborPage.startOrReviewDirectLabor();
                expect(await closeoutDirectLaborPage.getAvgCrewRateCostColumnTextboxesvalue()).toEqual('0.00');
            break;
        }
    });
    it('Test04 ensure systems in original estimate remains same and not corrupted', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                /*expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('Distribution Equipment');
                expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('UPS & Standby Power');
                expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('Earthing & Lightning Protection');
                expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('Circuit Breakers');
                expect(await systemsPage.getAllItemListsDescriptions('Circuit Protection')).toContain('Switch & Fusegear');*/
            break;
            case 'US': {
                await navigateToEstimatesPage();
                await estimatesPage.clickOnEstimate(estimateName1);
                await navigateToSystemsPage();
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Copper, Type L, 95/5 Solder');
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Malleable Iron, Black, 150#, Thread');
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Carbon Steel, Std Wt, Groove');
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Carbon Steel, Std Wt, Butt Weld');
                expect(await systemsPage.getAllItemListsDescriptions('Chilled Water (Return)')).toContain('Copper, Type L, Press');
            break;
            }
        }
    });
    it('Test05 ensure systems are empty in duplicate estimate(Estimate duplicated from empty estimate)', async () => {
        await navigateToEstimatesPage();
        switch (browser.params.login.region) {
            case 'UK':
                //await duplicateEstimate(estimateName2, duplicateestimateName2, [DeselectOptions.CloseoutInformation]);
            break;
            case 'US': {
                await duplicateEstimate(estimateName2, duplicateestimateName2, [DeselectOptions.ScheduleItems,DeselectOptions.CloseoutInformation]);
                await navigateToSystemsPage();
                expect(await systemsPage.getNumberOfAllAddedSystems()).toEqual(0);
            break;
            }
        }
        /*await navigateToSystemsPage();
        expect(await systemsPage.getNumberOfAllAddedSystems()).toEqual(0);*/
    });

});