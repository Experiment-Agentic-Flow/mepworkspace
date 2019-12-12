import { createNewEstimates, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { SecondaryNavigationPage } from "../pages/secondary-navigation.page";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { generateUniqueName } from "../utils/name-helper.util";
import { TakeoffPage } from "../../takeoff/pages/takeoff.page";
import { browser } from "protractor";

describe('Navigation header displays selected estimate name tests', () => {
    const estimateName = generateUniqueName('Nav Header Estimate');
    const estimatesPage= new EstimatesPage();
    const indexPage = new HoneycombIndexPage();
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const takeoffPage = new TakeoffPage();

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - Should display the selected estimate name in the central navigation header when the systems/picklist route is active', async () => {
        await secondaryNavigationPage.clickSystemsLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Test 2 - Should display the selected estimate name in the central navigation header when the drawings route is active', async () => {
        await secondaryNavigationPage.clickDrawingsLink();
        
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });    

    it('Test 3 - Should display the selected estimate name in the central navigation header when the takeoff route is active', async () => {
        await secondaryNavigationPage.clickTakeoffLink();
        
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Test 4 - Should NOT display the selected estimate name in the central navigation header when the estimates route is active', async () => {
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();

        await drawingsPage.clickBackToEstimatesLink(estimateName);
        expect(estimatesPage.isSelectedEstimateNameDisplayed()).toBeFalsy();
    });    
});