import { browser } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { deleteEstimate, duplicateEstimate, createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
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
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../src/libs/search/utils/search-helper.util";
import { commonTakeoffTestData } from "../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { DeselectOptions } from '../../../../src/libs/estimates/pages/duplicate-estimate-pop-up.page';
import { CloseoutFinalPricingPage } from "../../closeout/final-pricing/pages/final-pricing.page";

describe('Spec08 - Duplicate Estimate Copy All  - region ' + browser.params.login.region, () => {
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
                await secondaryNavigationPage.clickTakeoffLink();
                /*await navigateToSystemsPage();
                await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData.system]);*/
                await addItemsToPicklist([commonTakeoffTestData.searchData.searchKey], [commonTakeoffTestData.searchData.size], [commonTakeoffTestData.searchData.quantity]);
                await navigateToCloseoutPage();
                await addLabor(1, averageCrewRateData.UKData1, 1, calculatedCrewRateData.UKData1, indirectLaborData.UKData4);
                await closeoutPage.clickRentalEquipmentTab();
                await addRentalEquipment(rentalEquipmentData.UKData3);
                await closeoutPage.clickGeneralExpensesTab();
                await addGeneralExpenses(generalExpensesData.UKData3);
                await closeoutPage.clickSubContractorsTab();
                await addSubContractorGroupWithQuoteAndTaxes(1, subContractorData.UKData1);
                await secondaryNavigationPage.clickEstimateLink(estimateName);
                await duplicateEstimate(estimateName, duplicateEstimateName, [DeselectOptions.None]);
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
                await duplicateEstimate(estimateName, duplicateEstimateName, [DeselectOptions.None]);
                break;
        }
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName, duplicateEstimateName);
        done();
    })

    it('Test01 ensure that Schedule Items are copied correctly when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                break;
            case 'US':
                await navigateToScheduleItemsPage();
                expect(await scheduleItemsPage.getAllCellValuesForRow(0)).toEqual([' Item0 ', '  ', 'Pipe', ' 450.000 ', ' 0.00 ', 'Count based']);
                break;
        }
    })

    it('Test02 ensure that Systems are copied correctly when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                /*await navigateToSystemsPage();
                expect(await systemsPage.isSystemSavedAndDisplayed(commonTakeoffTestData.searchData.system)).toBe(true);
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.clickTakeoffListSelectCell();
                expect(await ticksheetPage.isTakeoffListItemDisplayed(commonTakeoffTestData.searchData.picklistitem)).toBe(true);
                await ticksheetPage.clickBackToEstimateButton(duplicateEstimateName);*/
                break;
            case 'US':
                await navigateToSystemsPage();
                expect(await systemsPage.isSystemSavedAndDisplayed('Chilled Water (Return)')).toBe(true);
                await navigateToTicksheetPage();
                await ticksheetPage.clickStartTakeoffButton();
                await ticksheetPage.clickTakeoffListSelectCell();
                expect(await ticksheetPage.isTakeoffListItemDisplayed('Copper, Type L, 95/5 Solder-Chilled Water (Return)')).toBe(true);
                await ticksheetPage.clickBackToEstimateButton(duplicateEstimateName);
                break;
        }
    })

    it('Test03 ensure that Closeout - Direct Labor is copied correctly when an estimate is duplicated', async () => {
        await navigateToCloseoutPage();
        await closeoutLaborPage.startOrReviewDirectLabor();
        switch (browser.params.login.region) {
            case 'UK':
                expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getAllCellValuesForRow(1)).toEqual(['Foreman', '0', '299.99']);

                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getAllCellValuesForRow(1)).toEqual(['10.00']);

                expect(await closeoutDirectLaborPage.getTotalLaborHours()).toEqual('10.000');
                expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '8,697.58');
                break;
            case 'US':
                expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getAllCellValuesForRow(1)).toEqual([calculatedCrewRateData.USData1.Description, calculatedCrewRateData.USData1.Quantity,
                calculatedCrewRateData.USData1.Cost, calculatedCrewRateData.USData1.Burden, calculatedCrewRateData.USData1.Fringe, calculatedCrewRateData.USData1.Total]);

                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getAllCellValuesForRow(1)).toEqual([averageCrewRateData.USData1.Cost, averageCrewRateData.USData1.Burden + "%",
                averageCrewRateData.USData1.Fringe, browser.params.login.currency + averageCrewRateData.USData1.Total]);
                
                expect(await closeoutDirectLaborPage.getTotalLaborHours()).toEqual('15.000');
                expect(await closeoutDirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '12,940.18');
                break;
        }
    })

    it('Test04 ensure that indirect labor is copied correctly when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickLaborTab();
                await closeoutPage.clickIndirectLaborStartButton();

                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(4)).toEqual([indirectLaborData.UKData4.Description, indirectLaborData.UKData4.Hours,
                indirectLaborData.UKData4.Cost, indirectLaborData.UKData4.Total]);

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('10.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '8,697.58');
                break;
            case 'US':
                await closeoutPage.clickLaborTab();
                await closeoutPage.clickIndirectLaborStartButton();

                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(4)).toEqual([indirectLaborData.USData4.Description, indirectLaborData.USData4.Hours,
                indirectLaborData.USData4.Cost, indirectLaborData.USData4.Burden, indirectLaborData.USData4.Fringe, indirectLaborData.USData4.HourlyCost, indirectLaborData.USData4.Total]);

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('15.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '12,940.18');
                break;
        }
    })

    it('Test05 ensure that rental equipment is copied correctly when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickRentalEquipmentTab();
                
                expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual([rentalEquipmentData.UKData3.Description, rentalEquipmentData.UKData3.Quantity,
                rentalEquipmentData.UKData3.Duration, rentalEquipmentData.UKData3.RateType, rentalEquipmentData.UKData3.Rate, rentalEquipmentData.UKData3.SubTotal,
                rentalEquipmentData.UKData3.Markup, rentalEquipmentData.UKData3.Total]);

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('10.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '8,697.58');
                break;
            case 'US':
                await closeoutPage.clickRentalEquipmentTab();

                expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual([rentalEquipmentData.USData3.Description, rentalEquipmentData.USData3.Quantity,
                rentalEquipmentData.USData3.Duration, rentalEquipmentData.USData3.RateType, rentalEquipmentData.USData3.Rate, rentalEquipmentData.USData3.SubTotal, rentalEquipmentData.USData3.Tax,
                rentalEquipmentData.USData3.Overhead, rentalEquipmentData.USData3.Markup, rentalEquipmentData.USData3.Total]);

                expect(await closeoutRentalEquipmentPage.getTotalLaborHours()).toEqual('15.000');
                expect(await closeoutRentalEquipmentPage.getProjectTotal()).toEqual(browser.params.login.currency + '12,940.18');
                break;
        }
    })

    it('Test06 ensure that general expenses is copied correctly when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickGeneralExpensesTab();

                expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(3)).toEqual([generalExpensesData.UKData3.Description, generalExpensesData.UKData3.Quantity,
                generalExpensesData.UKData3.Cost, generalExpensesData.UKData3.SubTotal, generalExpensesData.UKData3.Markup, generalExpensesData.UKData3.Total]);

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('10.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '8,697.58');
                break;
            case 'US':
                await closeoutPage.clickGeneralExpensesTab();

                expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(3)).toEqual([generalExpensesData.USData3.Description, generalExpensesData.USData3.Quantity,
                generalExpensesData.USData3.Cost, generalExpensesData.USData3.SubTotal, generalExpensesData.USData3.Tax, generalExpensesData.USData3.Overhead,
                generalExpensesData.USData3.Markup, generalExpensesData.USData3.Total]);

                expect(await closeoutGeneralExpensesPage.getTotalLaborHours()).toEqual('15.000');
                expect(await closeoutGeneralExpensesPage.getProjectTotal()).toEqual(browser.params.login.currency + '12,940.18');
                break;
        }
    })

    it('Test07 ensure that sub-contractor is copied correctly when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickSubContractorsTab();

                expect(await closeoutSubContractorPage.getGroupSubTotal(1)).toContain(browser.params.login.currency + subContractorData.UKData1.Lumpsum);
                expect(await closeoutSubContractorPage.getGroupTotalCost(1)).toContain(browser.params.login.currency + '103.00');

                expect(await closeoutIndirectLaborPage.getTotalLaborHours()).toEqual('10.000');
                expect(await closeoutIndirectLaborPage.getProjectTotal()).toEqual(browser.params.login.currency + '8,697.58');
                break;
            case 'US':
                await closeoutPage.clickSubContractorsTab();

                expect(await closeoutSubContractorPage.getGroupSubTotal(1)).toContain(browser.params.login.currency + subContractorData.USData1.Lumpsum);
                expect(await closeoutSubContractorPage.getGroupTotalCost(1)).toContain(browser.params.login.currency + '106.11');

                expect(await closeoutSubContractorPage.getTotalLaborHours()).toEqual('15.000');
                expect(await closeoutSubContractorPage.getProjectTotal()).toEqual(browser.params.login.currency + '12,940.18');
                break;
        }
    })

    it('Test08 ensure that final pricing is copied correctly when an estimate is duplicated', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '8,697.58');
                expect(await closeoutFinalPricingPage.getTotalLaborHours()).toEqual('10.000');
                break;
            case 'US':
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getProjectTotal()).toEqual(browser.params.login.currency + '12,940.18');
                expect(await closeoutFinalPricingPage.getTotalLaborHours()).toEqual('15.000');
                break;
        }
    })
})


