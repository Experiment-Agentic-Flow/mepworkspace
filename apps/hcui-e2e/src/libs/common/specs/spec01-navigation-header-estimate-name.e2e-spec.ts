import { deleteEstimate, createNewEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { login } from "../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../pages/secondary-navigation.page";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { generateUniqueName } from "../utils/name-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { EstimateSetupPage } from "../../estimate-setup/pages/estimate-setup.page";

describe('Spec01 - Navigation header displays selected estimate name tests', () => {
    const estimateName = generateUniqueName('Nav Header Estimate');
    const estimatesPage = new EstimatesPage();
    const indexPage = new HoneycombIndexPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const takeoffPage = new TakeoffPage();
    const estimateSetupPage = new EstimateSetupPage();

    beforeAll(async (done) => {
        await login();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        done();
    })

    afterAll(async (done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 Should display the selected estimate name in the central navigation header when the estimate setup route is active', async () => {
        await secondaryNavigationPage.clickEstimateSetupLink();
        expect(await indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Test02 Should display the selected estimate name in the central navigation header when the systems/picklist route is active', async () => {
        await estimateSetupPage.clickSystemsLink();
        expect(await indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Test03 Should display the selected estimate name in the central navigation header when the systems/picklist route is active', async () => {
        await estimateSetupPage.clickScheduleItemsLink();
        expect(await indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Test04 Should display the selected estimate name in the central navigation header when the takeoff route is active - *HON-2459*', async () => {
        await secondaryNavigationPage.clickTakeoffLink();
        expect(await indexPage.isEstimateNameDisplayed()).toBeTruthy();
    });

    it('Test05 Should NOT display the selected estimate name in the central navigation header when the estimates route is active', async () => {
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickBackToEstimateLink(estimateName);

        expect(await estimatesPage.isSelectedEstimateNameDisplayed()).toBeFalsy();
    });
});