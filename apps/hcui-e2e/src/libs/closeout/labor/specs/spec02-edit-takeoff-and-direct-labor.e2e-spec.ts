import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { CloseoutLaborPage } from "../pages/closeout-labor.page";
import { addSystemAndNavigateToTakeOff, addItemsToPicklist } from "../../../search/utils/search-helper.util";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { commonTakeoffTestData } from "../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { directLaborData } from "../test-data/direct-labor-data";
import { CloseoutDirectLaborAverageCrewRatePage, AverageCrewRateUSGridColumns, AverageCrewRateUKGridColumns } from "../direct-labor/average-crew-rate/pages/closeout-direct-labor-average-crew-rate.page";
import { CloseoutDirectLaborCalculatedCrewRatePage, CalculatedCrewRateUSGridColumns, CalculatedCrewRateUKGridColumns } from "../direct-labor/calculated-crew-rate/pages/closeout-direct-labor-calculated-crew-rate.page";
import { CloseoutDirectLaborPage, RateTables } from "../direct-labor/pages/closeout-direct-labor.page";
import { PricedItemsGridColumns, PricedItemsPage } from "../../../summary/pricedItems/pages/priced-items.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";

describe('Spec02 - edit takeoff and direct labor tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('EditTakeoffAndDirectLaborTests');
    const systemsPage = new SystemsPage();
    const closeoutPage = new CloseoutPage();
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
    const closeoutDirectLaborAverageCrewRatePage = new CloseoutDirectLaborAverageCrewRatePage();
    const closeoutDirectLaborCalculatedCrewRatePage = new CloseoutDirectLaborCalculatedCrewRatePage();
    const pricedItemsPage = new PricedItemsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(async (done) => {
        await login();
        switch (browser.params.login.region) {
            case 'US':
                await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
                await navigateToSystemsPage();
                await addSystem('Sanitary Vent');
                await systemsPage.clickBeginTakeoffButton();
                await addTakeoffItem('ABS, DWV, SCH 40, Solvent Cement-Sanitary Vent', 'Schedule 40 ABS DWV Foam Core', '2', 10);
                await browser.sleep(1000);
                await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
                await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                    [AverageCrewRateUSGridColumns.Cost, AverageCrewRateUSGridColumns.Burden, AverageCrewRateUSGridColumns.Fringe],
                    [directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
                await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
                await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                    [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
                    [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
                await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(2,
                    [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
                    [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
                await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(3,
                    [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
                    [directLaborData.USData1.Quantity, directLaborData.USData1.Cost, directLaborData.USData1.Burden, directLaborData.USData1.Fringe]);
                await browser.sleep(1000);

                break;

            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await secondaryNavigationPage.clickTakeoffLink();
                /*await navigateToSystemsPage();
                await addSystemAndNavigateToTakeOff([commonTakeoffTestData.searchData2.system]);*/
                await addItemsToPicklist([commonTakeoffTestData.searchData2.searchKey], [commonTakeoffTestData.searchData2.size], [commonTakeoffTestData.searchData2.quantity]);
                browser.sleep(1000);
                await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
                await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                    [AverageCrewRateUKGridColumns.Cost],
                    [directLaborData.UKData1.Cost]);
                await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
                await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                    [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
                    [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
                await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(2,
                    [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
                    [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
                await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(3,
                    [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
                    [directLaborData.UKData2.Quantity, directLaborData.UKData2.Cost]);
                await browser.sleep(1000);

                break;
        }
        done();
    });

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that total labor cost and total hours from direct labor section and footer are correct when labor value for takeoff item is edited in summary', async () => {
        await navigateToSummaryPage();
        await pricedItemsPage.enterNewValueInGridCell(0, PricedItemsGridColumns.Labor, 0.025);
        await browser.sleep(1000);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        switch (browser.params.login.region) {
            case 'US':
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '6.38');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '6.38');

                break;

            case 'UK':
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '2.50');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '2.50');

                break;
        }
    });

    it('Test02 ensure that total labor cost and total hours from direct labor section and footer are correct when foreman is edited after changing labor for takeoff item', async () => {
        switch (browser.params.login.region) {
            case 'US':
                await closeoutLaborPage.startOrReviewDirectLabor();
                await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                    [CalculatedCrewRateUSGridColumns.Quantity, CalculatedCrewRateUSGridColumns.Cost, CalculatedCrewRateUSGridColumns.Burden, CalculatedCrewRateUSGridColumns.Fringe],
                    ['1', '15', '10', '25']);
                await browser.sleep(1000);
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                    [AverageCrewRateUSGridColumns.Cost, AverageCrewRateUSGridColumns.Burden, AverageCrewRateUSGridColumns.Fringe],
                    ['15', '10', '25']);
                await closeoutPage.clickLaborTab();
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '10.38');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '10.38');

                break;

            case 'UK':
                await closeoutLaborPage.startOrReviewDirectLabor();
                await closeoutDirectLaborCalculatedCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                    [CalculatedCrewRateUKGridColumns.Quantity, CalculatedCrewRateUKGridColumns.Cost],
                    ['1', '15']);
                await browser.sleep(1000);
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                await closeoutDirectLaborAverageCrewRatePage.grid.enterNewVaueInMultipleGridCells(1,
                    [AverageCrewRateUKGridColumns.Cost],
                    ['15']);
                await closeoutPage.clickLaborTab();
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '3.75');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '3.75');

                break;
        }
    });

});