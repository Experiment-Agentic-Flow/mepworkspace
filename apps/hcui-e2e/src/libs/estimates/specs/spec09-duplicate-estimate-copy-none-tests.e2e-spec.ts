import { browser } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { deleteEstimate, duplicateEstimate, createNewEstimate } from "../utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../pages/create-estimate-pop-up.page";
import { navigateToScheduleItemsPage, navigateToSystemsPage, navigateToTicksheetPage, navigateToCloseoutPage } from "../../common/utils/navigation-helper.util";
import { addNewScheduleItem } from "../../estimate-setup/schedule-items/utils/add-edit-delete-schedule-item.util";
import { addSystem, assignSheduleListToSystem } from "../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../systems/pages/systems.page";
import { ScheduleItemsPage } from "../../estimate-setup/schedule-items/pages/schedule-items.page";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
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
import { CloseoutLaborPage } from "../../closeout/labor/pages/closeout-labor.page";
import { CloseoutDirectLaborPage, RateTables } from "../../closeout/labor/direct-labor/pages/closeout-direct-labor.page";
import { CloseoutDirectLaborAverageCrewRatePage } from "../../closeout/labor/direct-labor/average-crew-rate/pages/closeout-direct-labor-average-crew-rate.page";
import { CloseoutDirectLaborCalculatedCrewRatePage } from "../../closeout/labor/direct-labor/calculated-crew-rate/pages/closeout-direct-labor-calculated-crew-rate.page";
import { CloseoutIndirectLaborPage } from "../../closeout/labor/indirect-labor/pages/closeout-indirect-labor.page";
import { CloseoutRentalEquipmentPage } from "../../closeout/rental-equipment/pages/closeout-rental-equipment.page";
import { CloseoutGeneralExpensesPage } from "../../closeout/general-expenses/pages/closeout-general-expenses.page";
import { CloseoutSubcontractorsPage } from "../../closeout/sub-contractors/pages/closeout-sub-contractor.page";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../search/utils/search-helper.util";
import { commonTakeoffTestData } from "../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { DeselectOptions } from '../pages/duplicate-estimate-pop-up.page';
import { CloseoutFinalPricingPage } from "../../closeout/final-pricing/pages/final-pricing.page";

describe('Spec09 - Duplicate Estimate Copy None  - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('EstimateToDuplicate');
    const duplicateEstimateName = generateUniqueName('DuplicatedEstimate');

    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutPage = new CloseoutPage();
    const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();
    const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
    const closeoutFinalPricingPage = new CloseoutFinalPricingPage();
    const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
    const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
    const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
    const closeoutSubContractorPage = new CloseoutSubcontractorsPage();
    const scheduleItemsPage = new ScheduleItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();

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
                await duplicateEstimate(estimateName, duplicateEstimateName, [DeselectOptions.All]);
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
                await duplicateEstimate(estimateName, duplicateEstimateName, [DeselectOptions.All]);
                break;
        }
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName, duplicateEstimateName);
        done();
    })

    it('Test01 ensure that Schedule Items are not copied when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                break;
            case 'US':
                await navigateToScheduleItemsPage();
                expect(await scheduleItemsPage.getNumberOfRows()).toEqual(1);
                break;
        }
    })

    it('Test02 ensure that Systems are not copied when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await navigateToSystemsPage();
                expect(await systemsPage.isNoSystemTextDisplayed()).toBe(true);
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.clickTakeoffListSelectCell();
                expect(await ticksheetPage.isTakeoffListItemDisplayed(commonTakeoffTestData.searchData.picklistitem)).toBe(false);
                await ticksheetPage.clickBackToEstimateButton(duplicateEstimateName);
            break;
            case 'US':
                await navigateToSystemsPage();
                expect(await systemsPage.isNoSystemTextDisplayed()).toBe(true);
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.clickTakeoffListSelectCell();
                expect(await ticksheetPage.isTakeoffListItemDisplayed('Copper, Type L, 95/5 Solder-Chilled Water (Return)')).toBe(false);
                await ticksheetPage.clickBackToEstimateButton(duplicateEstimateName);
            break;
        }
    })


    //await navigateToCloseoutPage();
    //await closeoutLaborPage.startOrReviewDirectLabor();
    //expect(await closeoutDirectLaborPage.getAvgCrewRateCostColumnTextboxesvalue()).toEqual('0.00');

    it('Test03 ensure that Closeout - Direct Labor is not copied when an estimate is duplicated', async () => {
        await navigateToCloseoutPage();
        await closeoutLaborPage.startOrReviewDirectLabor();
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getAllCellValuesForRow(1)).toEqual(['Foreman', '0', '0']);

                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getAllCellValuesForRow(1)).toEqual(['0.00']);

                expect(await closeoutDirectLaborPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
            case 'US':
                expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getAllCellValuesForRow(1)).toEqual([calculatedCrewRateData.USData11.Description, calculatedCrewRateData.USData11.Quantity,
                calculatedCrewRateData.USData11.Cost, calculatedCrewRateData.USData11.Burden, calculatedCrewRateData.USData11.Fringe, calculatedCrewRateData.USData11.Total]);

                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getAllCellValuesForRow(1)).toEqual([averageCrewRateData.USData11.Cost, averageCrewRateData.USData11.Burden + "%",
                averageCrewRateData.USData11.Fringe, browser.params.login.currency + averageCrewRateData.USData11.Total]);
                
                expect(await closeoutDirectLaborPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
        }
    })

    it('Test04 ensure that indirect labor is not copied when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickLaborTab();
                await closeoutPage.clickIndirectLaborStartButton();

                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(1)).toEqual([indirectLaborData.UKData1.Description, indirectLaborData.UKData1.Hours,
                indirectLaborData.UKData1.Cost, indirectLaborData.UKData1.Total]);

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
            case 'US':
                await closeoutPage.clickLaborTab();
                await closeoutPage.clickIndirectLaborStartButton();

                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(1)).toEqual([indirectLaborData.USData1.Description, indirectLaborData.USData1.Hours,
                indirectLaborData.USData1.Cost, indirectLaborData.USData1.Burden, indirectLaborData.USData1.Fringe, indirectLaborData.USData1.HourlyCost, indirectLaborData.USData1.Total]);

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
        }
    })

    it('Test05 ensure that rental equipment is not copied when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickRentalEquipmentTab();
                
                expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(1)).toEqual([rentalEquipmentData.UKData1.Description, rentalEquipmentData.UKData1.Quantity,
                rentalEquipmentData.UKData1.Duration, rentalEquipmentData.UKData1.RateType, rentalEquipmentData.UKData1.Rate, rentalEquipmentData.UKData1.SubTotal,
                rentalEquipmentData.UKData1.Markup, rentalEquipmentData.UKData1.Total]);

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
            case 'US':
                await closeoutPage.clickRentalEquipmentTab();

                expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(1)).toEqual([rentalEquipmentData.USData1.Description, rentalEquipmentData.USData1.Quantity,
                rentalEquipmentData.USData1.Duration, rentalEquipmentData.USData1.RateType, rentalEquipmentData.USData1.Rate, rentalEquipmentData.USData1.SubTotal, rentalEquipmentData.USData1.Tax,
                rentalEquipmentData.USData1.Overhead, rentalEquipmentData.USData1.Markup, rentalEquipmentData.USData1.Total]);

                expect(await closeoutRentalEquipmentPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
        }
    })

    it('Test06 ensure that general expenses is not copied when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickGeneralExpensesTab();

                expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(1)).toEqual([generalExpensesData.UKData1.Description, generalExpensesData.UKData1.Quantity,
                generalExpensesData.UKData1.Cost, generalExpensesData.UKData1.SubTotal, generalExpensesData.UKData1.Markup, generalExpensesData.UKData1.Total]);

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
            case 'US':
                await closeoutPage.clickGeneralExpensesTab();

                expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(1)).toEqual([generalExpensesData.USData1.Description, generalExpensesData.USData1.Quantity,
                generalExpensesData.USData1.Cost, generalExpensesData.USData1.SubTotal, generalExpensesData.USData1.Tax, generalExpensesData.USData1.Overhead,
                generalExpensesData.USData1.Markup, generalExpensesData.USData1.Total]);

                expect(await closeoutGeneralExpensesPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
        }
    })

    it('Test07 ensure that sub-contractor is not copied when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickSubContractorsTab();

                expect(await closeoutSubContractorPage.getGroupSubTotal(1)).toContain(browser.params.login.currency + '0.00');
                expect(await closeoutSubContractorPage.getGroupTotalCost(1)).toContain(browser.params.login.currency + '0.00');

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
            case 'US':
                await closeoutPage.clickSubContractorsTab();

                expect(await closeoutSubContractorPage.getGroupSubTotal(1)).toContain(browser.params.login.currency + '0.00');
                expect(await closeoutSubContractorPage.getGroupTotalCost(1)).toContain(browser.params.login.currency + '0.00');

                expect(await closeoutSubContractorPage.getTotalLaborHours()).toEqual('0.000');
                expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                break;
        }
    })

    it('Test08 ensure that final pricing is not copied when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                expect(await closeoutFinalPricingPage.getTotalLaborHours()).toEqual('0.000');
                break;
            case 'US':
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '0.00');
                expect(await closeoutFinalPricingPage.getTotalLaborHours()).toEqual('0.000');
                break;
        }
    })
})


