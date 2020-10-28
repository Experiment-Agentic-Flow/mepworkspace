import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToSummaryPage } from "../../../common/utils/navigation-helper.util";
import { CloseoutLaborPage } from "../pages/closeout-labor.page";
import { addItemsToPicklist } from "../../../search/utils/search-helper.util";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { commonTakeoffTestData } from "../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { directLaborData } from "../test-data/direct-labor-data";
import { CloseoutDirectLaborPage, RateTables } from "../direct-labor/pages/closeout-direct-labor.page";
import { PricedItemsGridColumns, PricedItemsPage } from "../../../summary/pricedItems/pages/priced-items.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { addAverageCrewRate } from "../direct-labor/average-crew-rate/utils/add-average-crew-rate-helper.utils";
import { addCalculatedCrewRate } from "../direct-labor/calculated-crew-rate/utils/add-calculated-crew-rate-helper.util";

describe('Spec02 - edit takeoff and direct labor tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('EditTakeoffAndDirectLaborTests');
    const systemsPage = new SystemsPage();
    const closeoutPage = new CloseoutPage();
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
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
                await addAverageCrewRate(1, directLaborData.USData1);
                await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
                await addCalculatedCrewRate(1, directLaborData.USData2);
                await addCalculatedCrewRate(2, directLaborData.USData2);
                await addCalculatedCrewRate(3, directLaborData.USData2);
                await browser.sleep(1000);

                break;

            case 'UK':
                await createNewEstimate(estimateName, EstimateLaborUnits.NoLaborUnitRequired, EstimateMeasurementUnits.NoMeasurementUnitRequired);
                await secondaryNavigationPage.clickTakeoffLink();
                await addItemsToPicklist([commonTakeoffTestData.searchData2.searchKey], [commonTakeoffTestData.searchData2.size], [commonTakeoffTestData.searchData2.quantity]);
                browser.sleep(1000);
                await secondaryNavigationPage.navigateToCloseoutDirectLaborPage();
                await addAverageCrewRate(1, directLaborData.UKData1);
                await closeoutDirectLaborPage.selectTable(RateTables.CalculatedCrewRateTable);
                await addCalculatedCrewRate(1, directLaborData.UKData2);
                await addCalculatedCrewRate(2, directLaborData.UKData2);
                await addCalculatedCrewRate(3, directLaborData.UKData2);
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
                await addCalculatedCrewRate(1, directLaborData.EditUSData1CalcCrewRate);
                await browser.sleep(1000);
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                await addAverageCrewRate(1, directLaborData.EditUSData1AvgCrewRate);
                await closeoutPage.clickLaborTab();
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '10.38');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '10.38');

                break;

            case 'UK':
                await closeoutLaborPage.startOrReviewDirectLabor();
                await addCalculatedCrewRate(1, directLaborData.EditUKData2);
                await browser.sleep(1000);
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                await addAverageCrewRate(1, directLaborData.EditUKData1);
                await closeoutPage.clickLaborTab();
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '3.75');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('0.250');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '3.75');

                break;
        }
    });

});