import { browser } from "protractor";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { CloseoutPage } from "../../pages/closeout.page";
import { login } from "../../../authenticate/utils/login-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { navigateToCloseoutPage, navigateToSystemsPage, navigateToSummaryPage, navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { CloseoutLaborPage } from "../pages/closeout-labor.page";
import { addItemsToPicklist } from "../../../search/utils/search-helper.util";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { SystemsPage } from "../../../systems/pages/systems.page";
import { addTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { commonTakeoffTestData } from "../../../../../test-data/luckins-item-data/common-takeoff-test-data";
import { directLaborData } from "../test-data/direct-labor-data";
import { CloseoutDirectLaborPage, RateTables } from "../direct-labor/pages/closeout-direct-labor.page";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { SecondaryNavigationPage } from "../../../common/pages/secondary-navigation.page";
import { addAverageCrewRate } from "../direct-labor/average-crew-rate/utils/add-average-crew-rate-helper.utils";
import { addCalculatedCrewRate } from "../direct-labor/calculated-crew-rate/utils/add-calculated-crew-rate-helper.util";

describe('Spec03 - delete takeoff and direct labor tests - region ' + browser.params.login.region, () => {
    const estimateName = generateUniqueName('DeleteTakeoffAndDirectLaborTests');
    const systemsPage = new SystemsPage();
    const closeoutPage = new CloseoutPage();
    const closeoutLaborPage = new CloseoutLaborPage();
    const closeoutDirectLaborPage = new CloseoutDirectLaborPage();
    const ticksheetPage = new TicksheetPage();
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
                await addTakeoffItem('ABS, DWV, SCH 40, Solvent Cement-Sanitary Vent', 'Nipple Std Wt Galv Stl x4', '2', 10);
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
                await addItemsToPicklist([commonTakeoffTestData.searchData1.searchKey], [commonTakeoffTestData.searchData1.size], [commonTakeoffTestData.searchData1.quantity]);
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

    it('Test01 ensure that total labor cost and total hours are correct when first takeoff item is deletd', async () => {
        await navigateToTicksheetPage();
        await ticksheetPage.deleteTakeoffItem(0);
        await navigateToCloseoutPage();
        await closeoutPage.clickLaborTab();
        switch (browser.params.login.region) {
            case 'US':
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('0.450');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '11.48');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('0.450');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '11.48');

                break;

            case 'UK':
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('2.500');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '25.00');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('2.500');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '25.00');

                break;
        }
    });

    it('Test02 ensure that total labor cost and total hours from direct labor section and footer are correct when foreman is edited after deletion of takeoff item', async () => {
        switch (browser.params.login.region) {
            case 'US':
                await closeoutLaborPage.startOrReviewDirectLabor();
                await addCalculatedCrewRate(1, directLaborData.EditUSData1CalcCrewRate);
                await browser.sleep(1000);
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                await addAverageCrewRate(1, directLaborData.EditUSData1AvgCrewRate);
                await closeoutPage.clickLaborTab();
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('0.450');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '18.68');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('0.450');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '18.68');

                break;

            case 'UK':
                await closeoutLaborPage.startOrReviewDirectLabor();
                await addCalculatedCrewRate(1, directLaborData.EditUKData2);
                await browser.sleep(1000);
                await closeoutDirectLaborPage.selectTable(RateTables.AverageCrewRateTable);
                await addAverageCrewRate(1, directLaborData.EditUKData1);
                await closeoutPage.clickLaborTab();
                expect(await closeoutLaborPage.getFooterTotalHours()).toEqual('2.500');
                expect(await closeoutLaborPage.getFooterTotalLaborCost()).toEqual(browser.params.login.currency + '37.50');
                expect(await closeoutLaborPage.getDirectLaborTotalHours()).toEqual('2.500');
                expect(await closeoutLaborPage.getDirectLaborTotalCost()).toEqual(browser.params.login.currency + '37.50');

                break;
        }
    });

});