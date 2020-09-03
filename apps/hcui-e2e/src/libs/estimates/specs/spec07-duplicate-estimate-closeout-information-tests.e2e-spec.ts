import { browser } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { createNewEstimate, createNewEstimates, deleteEstimate, duplicateEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { navigateToScheduleItemsPage, navigateToSystemsPage, navigateToTicksheetPage, navigateToCloseoutPage, navigateToEstimatesPage } from "../../common/utils/navigation-helper.util";
import { addNewScheduleItem } from "../../estimate-setup/schedule-items/utils/add-edit-delete-schedule-item.util";
import { addSystem, assignSheduleListToSystem } from "../../systems/utils/add-system-helper.util";
import { EstimatesPage } from '../pages/estimates.page';
import { SystemsPage } from "../../systems/pages/systems.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../estimate-setup/schedule-items/pages/schedule-items.page";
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
import { CloseoutDirectLaborAverageCrewRatePage, AverageCrewRateUSGridColumns, AverageCrewRateUKGridColumns } from "../../closeout/labor/direct-labor/average-crew-rate/pages/closeout-direct-labor-average-crew-rate.page";
import { CloseoutDirectLaborCalculatedCrewRatePage, CalculatedCrewRateUSGridColumns, CalculatedCrewRateUKGridColumns } from "../../closeout/labor/direct-labor/calculated-crew-rate/pages/closeout-direct-labor-calculated-crew-rate.page";
import { CloseoutIndirectLaborPage, IndirectLaborGridColumns } from "../../closeout/labor/indirect-labor/pages/closeout-indirect-labor.page";
import { CloseoutRentalEquipmentPage, RentalEquipmentGridColumns } from "../../closeout/rental-equipment/pages/closeout-rental-equipment.page";
import { CloseoutGeneralExpensesPage, GEGridColumns } from "../../closeout/general-expenses/pages/closeout-general-expenses.page";
import { CloseoutSubcontractorsPage } from "../../closeout/sub-contractors/pages/closeout-sub-contractor.page";
import { CloseoutFinalPricingPage } from "../../closeout/pages/closeout-final-pricing.page";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../../src/libs/search/utils/search-helper.util";
import { commonTakeoffTestData } from "../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { DeselectOptions } from '../../../../src/libs/estimates/pages/duplicate-estimate-pop-up.page';

describe('Spec07 - Duplicate Estimate Closeout Information  - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('OriginalEstimateWithAllData');
    const duplicateEstimateName = generateUniqueName('DuplicateEstimateWithCloseoutInfo');
    const emptyEstimateName = generateUniqueName('OriginalEstimateWithNoData');
    const duplicateEmptyEstimateName = generateUniqueName('DuplicateEmptyEstimateWithCloseoutInfo');
    const estimatesPage = new EstimatesPage();
    const scheduleItemsPage = new ScheduleItemsPage();
    const systemsPage = new SystemsPage();
    const ticksheetPage = new TicksheetPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const closeoutPage = new CloseoutPage();
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
    const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();
    const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();
    const closeoutIndirectLaborPage = new CloseoutIndirectLaborPage();
    const closeoutRentalEquipmentPage = new CloseoutRentalEquipmentPage();
    const closeoutGeneralExpensesPage = new CloseoutGeneralExpensesPage();
    const closeoutSubContractorPage = new CloseoutSubcontractorsPage();
    const closeoutFinalPricingPage = new CloseoutFinalPricingPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'UK':
                await createNewEstimates([emptyEstimateName, estimateName], EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                //await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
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
                await createNewEstimates([emptyEstimateName, estimateName], EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                //await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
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
        await deleteEstimate(estimateName, duplicateEstimateName, emptyEstimateName, duplicateEmptyEstimateName);
        done();
    })

    it('Test01 ensure that Closeout Informations are copied in duplicated estimate from all data estimate', async () => {
        await closeoutLaborPage.startOrReviewDirectLabor();
        switch (browser.params.login.region) {
            case 'UK':
                // Verifying Calculated Crew Rate
                expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUKGridColumns.Quantity)).toEqual(calculatedCrewRateData.UKData1.Quantity);
                expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUKGridColumns.Cost)).toEqual(calculatedCrewRateData.UKData1.Cost);

                // Verifying Average Crew Rate
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUKGridColumns.Cost)).toEqual(averageCrewRateData.UKData1.Cost+".00");

                // Verifying Indirect Labor
                await closeoutPage.clickLaborTab();
                await closeoutPage.clickIndirectLaborStartButton();
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(4)).toEqual([
                    indirectLaborData.UKData4.Description,
                    indirectLaborData.UKData4.Hours,
                    indirectLaborData.UKData4.Cost,
                    indirectLaborData.UKData4.Total]);

                // Verifying Rental Equipment    
                await closeoutPage.clickRentalEquipmentTab(); 
                expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual([
                    rentalEquipmentData.UKData3.Description,
                    rentalEquipmentData.UKData3.Quantity,
                    rentalEquipmentData.UKData3.Duration,
                    rentalEquipmentData.UKData3.RateType,
                    rentalEquipmentData.UKData3.Rate,
                    rentalEquipmentData.UKData3.SubTotal,
                    rentalEquipmentData.UKData3.Markup,
                    rentalEquipmentData.UKData3.Total]);
                    
                // Verifying General Expenses
                await closeoutPage.clickGeneralExpensesTab();
                expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(3)).toEqual([
                    generalExpensesData.UKData3.Description,
                    generalExpensesData.UKData3.Quantity,
                    generalExpensesData.UKData3.Cost,
                    generalExpensesData.UKData3.SubTotal,
                    generalExpensesData.UKData3.Markup,
                    generalExpensesData.UKData3.Total]);    
                    
                // Verifying Sub-Contractors
                await closeoutPage.clickSubContractorsTab();
                expect(await closeoutSubContractorPage.getGroupSubTotal(1)).toContain(browser.params.login.currency + subContractorData.UKData1.Lumpsum);
                expect(await closeoutSubContractorPage.getGroupTotalCost(1)).toContain(browser.params.login.currency + '103.00');

                // Verifying Final Pricing
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain(browser.params.login.currency + '8,697.58');
                expect(await closeoutFinalPricingPage.getTotalLaborHours()).toContain('10.000');
            break;
            case 'US':
                 // Verifying Calculated Crew Rate
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Quantity)).toEqual(calculatedCrewRateData.USData1.Quantity);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Cost)).toEqual(calculatedCrewRateData.USData1.Cost);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Burden)).toEqual(calculatedCrewRateData.USData1.Burden);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Fringe)).toEqual(calculatedCrewRateData.USData1.Fringe);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Total)).toEqual(calculatedCrewRateData.USData1.Total);

                // Verifying Average Crew Rate
                 await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                 expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Cost)).toEqual(averageCrewRateData.USData1.Cost+".00");
                 expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Burden)).toEqual(averageCrewRateData.USData1.Burden+".000%");
                 expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Fringe)).toEqual(averageCrewRateData.USData1.Fringe+".00");
                 expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Total)).toEqual(browser.params.login.currency+ averageCrewRateData.USData1.Total);
 
                 // Verifying Indirect Labor
                 await closeoutPage.clickLaborTab();
                 await closeoutPage.clickIndirectLaborStartButton();
                 expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(4)).toEqual([
                    indirectLaborData.USData4.Description,
                    indirectLaborData.USData4.Hours,
                    indirectLaborData.USData4.Cost,
                    indirectLaborData.USData4.Burden,
                    indirectLaborData.USData4.Fringe,
                    indirectLaborData.USData4.HourlyCost,
                    indirectLaborData.USData4.Total]);
 
                 // Verifying Rental Equipment    
                 await closeoutPage.clickRentalEquipmentTab(); 
                 expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual([
                    rentalEquipmentData.USData3.Description,
                    rentalEquipmentData.USData3.Quantity,
                    rentalEquipmentData.USData3.Duration,
                    rentalEquipmentData.USData3.RateType,
                    rentalEquipmentData.USData3.Rate,
                    rentalEquipmentData.USData3.SubTotal,
                    rentalEquipmentData.USData3.Tax,
                    rentalEquipmentData.USData3.Overhead,
                    rentalEquipmentData.USData3.Markup,
                    rentalEquipmentData.USData3.Total]);
                     
                 // Verifying General Expenses
                 await closeoutPage.clickGeneralExpensesTab();
                 expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(3)).toEqual([
                    generalExpensesData.USData3.Description,
                    generalExpensesData.USData3.Quantity,
                    generalExpensesData.USData3.Cost,
                    generalExpensesData.USData3.SubTotal,
                    generalExpensesData.USData3.Tax,
                    generalExpensesData.USData3.Overhead,
                    generalExpensesData.USData3.Markup,
                    generalExpensesData.USData3.Total]);    
                     
                 // Verifying Sub-Contractors
                 await closeoutPage.clickSubContractorsTab();
                 expect(await closeoutSubContractorPage.getGroupSubTotal(1)).toContain(browser.params.login.currency + subContractorData.USData1.Lumpsum);
                 expect(await closeoutSubContractorPage.getGroupTotalCost(1)).toContain(browser.params.login.currency + '106.11');
 
                 // Verifying Final Pricing
                 await closeoutPage.clickFinalPricingTab();
                 expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain(browser.params.login.currency + '12,940.18');
                 expect(await closeoutFinalPricingPage.getTotalLaborHours()).toContain('15.000');
            break;   
        }
    }) 

    it('Test02 ensure that Schedule Item are not copied in duplicated estimate from all data estimate', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                console.log("Schdeule Items is not supported for UK region");
            break;
            case 'US':
                await navigateToScheduleItemsPage();
                //expect(await scheduleItemsPage.getAllCellValuesForRow(0)).toEqual([ '  ', '  ', ' ', ' 0.000 ', ' 0.00 ', 'Count based' ]);
                //expect(await scheduleItemsPage.getValueInGridCell(0, ScheduleItemsGridColumns.Symbol)).toEqual('  ');
                expect(await scheduleItemsPage.getValueInGridCell(0, ScheduleItemsGridColumns.Description)).toEqual('  ');
                expect(await scheduleItemsPage.getValueInGridCell(0, ScheduleItemsGridColumns.ItemType)).toEqual(' ');
                expect(await scheduleItemsPage.getValueInGridCell(0, ScheduleItemsGridColumns.Price)).toEqual(' 0.00 ');
                expect(await scheduleItemsPage.getValueInGridCell(0, ScheduleItemsGridColumns.Labor)).toEqual(' 0.000 ');
                expect(await scheduleItemsPage.getValueInGridCell(0, ScheduleItemsGridColumns.QuantityIs)).toEqual('Count based');
            break;
        }
    })

    it('Test03 ensure that Systems are not copied in duplicated estimate from all data estimate', async () => {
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

    it('Test04 ensure that Closeout Informations are still fine in original estimate', async () => {
        await estimatesPage.clickOnEstimate(estimateName);
        await navigateToCloseoutPage();
        await closeoutLaborPage.startOrReviewDirectLabor();
        switch (browser.params.login.region) {
            case 'UK':
                // Verifying Average Crew Rate
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUKGridColumns.Cost)).toEqual(averageCrewRateData.UKData1.Cost+".00");

                // Verifying Calculated Crew Rate
                await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
                expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUKGridColumns.Quantity)).toEqual(calculatedCrewRateData.UKData1.Quantity);
                expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUKGridColumns.Cost)).toEqual(calculatedCrewRateData.UKData1.Cost);

                // Verifying Indirect Labor
                await closeoutPage.clickLaborTab();
                await closeoutPage.clickIndirectLaborStartButton();
                expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(4)).toEqual([
                    indirectLaborData.UKData4.Description,
                    indirectLaborData.UKData4.Hours,
                    indirectLaborData.UKData4.Cost,
                    indirectLaborData.UKData4.Total]);

                // Verifying Rental Equipment    
                await closeoutPage.clickRentalEquipmentTab(); 
                expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual([
                    rentalEquipmentData.UKData3.Description,
                    rentalEquipmentData.UKData3.Quantity,
                    rentalEquipmentData.UKData3.Duration,
                    rentalEquipmentData.UKData3.RateType,
                    rentalEquipmentData.UKData3.Rate,
                    rentalEquipmentData.UKData3.SubTotal,
                    rentalEquipmentData.UKData3.Markup,
                    rentalEquipmentData.UKData3.Total]);
                    
                // Verifying General Expenses
                await closeoutPage.clickGeneralExpensesTab();
                expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(3)).toEqual([
                    generalExpensesData.UKData3.Description,
                    generalExpensesData.UKData3.Quantity,
                    generalExpensesData.UKData3.Cost,
                    generalExpensesData.UKData3.SubTotal,
                    generalExpensesData.UKData3.Markup,
                    generalExpensesData.UKData3.Total]);    
                    
                // Verifying Sub-Contractors
                await closeoutPage.clickSubContractorsTab();
                expect(await closeoutSubContractorPage.getGroupSubTotal(1)).toContain(browser.params.login.currency + subContractorData.UKData1.Lumpsum);
                expect(await closeoutSubContractorPage.getGroupTotalCost(1)).toContain(browser.params.login.currency + '103.00');

                // Verifying Final Pricing
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain(browser.params.login.currency + '8,709.23');
                expect(await closeoutFinalPricingPage.getTotalLaborHours()).toContain('10.300');

                await secondaryNavigationPage.clickEstimateLink(estimateName);
            break;
            case 'US':
                // Verifying Average Crew Rate   
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Cost)).toEqual(averageCrewRateData.USData1.Cost+".00");
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Burden)).toEqual(averageCrewRateData.USData1.Burden+".000%");
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Fringe)).toEqual(averageCrewRateData.USData1.Fringe+".00");
                expect(await closeoutDirectLaborAverageCrewRatePage.grid.getValueInGridCell(1, AverageCrewRateUSGridColumns.Total)).toEqual(browser.params.login.currency+ averageCrewRateData.USData1.Total);

                 // Verifying Calculated Crew Rate
                 await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Quantity)).toEqual(calculatedCrewRateData.USData1.Quantity);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Cost)).toEqual(calculatedCrewRateData.USData1.Cost);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Burden)).toEqual(calculatedCrewRateData.USData1.Burden);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Fringe)).toEqual(calculatedCrewRateData.USData1.Fringe);
                 expect(await closeoutDirectLaborCalculatedCrewRatePage.grid.getValueInGridCell(1, CalculatedCrewRateUSGridColumns.Total)).toEqual(calculatedCrewRateData.USData1.Total);
 
                 // Verifying Indirect Labor
                 await closeoutPage.clickLaborTab();
                 await closeoutPage.clickIndirectLaborStartButton();
                 expect(await closeoutIndirectLaborPage.grid.getAllCellValuesForRow(4)).toEqual([
                    indirectLaborData.USData4.Description,
                    indirectLaborData.USData4.Hours,
                    indirectLaborData.USData4.Cost,
                    indirectLaborData.USData4.Burden,
                    indirectLaborData.USData4.Fringe,
                    indirectLaborData.USData4.HourlyCost,
                    indirectLaborData.USData4.Total]);
 
                 // Verifying Rental Equipment    
                 await closeoutPage.clickRentalEquipmentTab(); 
                 expect(await closeoutRentalEquipmentPage.grid.getAllCellValuesForRow(3)).toEqual([
                    rentalEquipmentData.USData3.Description,
                    rentalEquipmentData.USData3.Quantity,
                    rentalEquipmentData.USData3.Duration,
                    rentalEquipmentData.USData3.RateType,
                    rentalEquipmentData.USData3.Rate,
                    rentalEquipmentData.USData3.SubTotal,
                    rentalEquipmentData.USData3.Tax,
                    rentalEquipmentData.USData3.Overhead,
                    rentalEquipmentData.USData3.Markup,
                    rentalEquipmentData.USData3.Total]);
                     
                 // Verifying General Expenses
                 await closeoutPage.clickGeneralExpensesTab();
                 expect(await closeoutGeneralExpensesPage.grid.getAllCellValuesForRow(3)).toEqual([
                    generalExpensesData.USData3.Description,
                    generalExpensesData.USData3.Quantity,
                    generalExpensesData.USData3.Cost,
                    generalExpensesData.USData3.SubTotal,
                    generalExpensesData.USData3.Tax,
                    generalExpensesData.USData3.Overhead,
                    generalExpensesData.USData3.Markup,
                    generalExpensesData.USData3.Total]);    
                     
                 // Verifying Sub-Contractors
                 await closeoutPage.clickSubContractorsTab();
                 expect(await closeoutSubContractorPage.getGroupSubTotal(1)).toContain(browser.params.login.currency + subContractorData.USData1.Lumpsum);
                 expect(await closeoutSubContractorPage.getGroupTotalCost(1)).toContain(browser.params.login.currency + '106.11');
 
                 // Verifying Final Pricing
                 await closeoutPage.clickFinalPricingTab();
                 expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain(browser.params.login.currency + '14,203.13');
                 expect(await closeoutFinalPricingPage.getTotalLaborHours()).toContain('23.700');

                 await secondaryNavigationPage.clickEstimateLink(estimateName);
            break;   
        }
    })
    
    it('Test05 ensure that nothing is copied in duplicated estimate from empty estimate', async () => {
        switch (browser.params.login.region) {
            case 'UK':
                await duplicateEstimate(emptyEstimateName, duplicateEmptyEstimateName, [DeselectOptions.Systems]);
                await navigateToCloseoutPage();

                // Verifying Final Pricing
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain(browser.params.login.currency + '0.00');
                expect(await closeoutFinalPricingPage.getTotalLaborHours()).toContain('0.000');
            break;
            case 'US':
                await duplicateEstimate(emptyEstimateName, duplicateEmptyEstimateName, [DeselectOptions.ScheduleItems, DeselectOptions.Systems]);
                await navigateToCloseoutPage();

                // Verifying Final Pricing
                await closeoutPage.clickFinalPricingTab();
                expect(await closeoutFinalPricingPage.getEstimateTotal()).toContain(browser.params.login.currency + '0.00');
                expect(await closeoutFinalPricingPage.getTotalLaborHours()).toContain('0.000');

            break;
        }
    })
})