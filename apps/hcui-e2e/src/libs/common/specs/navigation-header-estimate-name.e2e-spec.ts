import { createNewEstimates, deleteAllEstimates } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { navigateToDrawingsPageFromTakeoffPage } from "../../takeoff/utils/navigation-from-takeoff-page-helper.util";
import { SecondaryNavigationPage } from "../pages/secondary-navigation.page";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { generateUniqueName } from "../utils/name-helper.util";

describe('Navigation header displays selected estimate name tests', () => {
    const estimateName = generateUniqueName('Nav Header Estimate');
    const estimatesPage= new EstimatesPage();
    const indexPage = new HoneycombIndexPage();
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - Should display the selected estimate name in the central navigation header when the systems/picklist route is active', async () => {
        await secondaryNavigationPage.clickSystemsLink();
        await expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Test 2 - Should display the selected estimate name in the central navigation header when the drawings route is active', async () => {
        await secondaryNavigationPage.clickDrawingsLink();
        await expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });    

    it('Test 3 - Should display the selected estimate name in the central navigation header when the takeoff route is active', async () => {
        await secondaryNavigationPage.clickTakeoffLink();
        await expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
        await navigateToDrawingsPageFromTakeoffPage();
    });

    it('Test 4 - Should NOT display the selected estimate name in the central navigation header when the estimates route is active', async () => {
        await drawingsPage.clickBackToEstimatesButton();
        await expect(estimatesPage.isSelectedEstimateNameDisplayed()).toBeFalsy();
    });    
});