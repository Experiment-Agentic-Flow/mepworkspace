import { createNewEstimates, deleteAllEstimates } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { navigateToDrawingsPageFromTakeoffPage } from "../../takeoff/utils/navigation-from-takeoff-page-helper.util";
import { SecondaryNavigationPage } from "../pages/secondary-navigation.page";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
import { HoneycombIndexPage } from "../../../app/pages/honeycomb-index.page";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
const dateFormat = require('dateformat');

describe('Navigation header displays selected estimate name tests', () => {
    const estimateName = 'Nav Header Estimate'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const estimatesPage= new EstimatesPage();
    const indexPage = new HoneycombIndexPage();
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - Should display the selected estimate name in the central navigation header when the systems/materials route is active', () => {
        secondaryNavigationPage.clickSystemsLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Test 2 - Should display the selected estimate name in the central navigation header when the drawings route is active', () => {
        secondaryNavigationPage.clickDrawingsLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });    

    it('Test 3 - Should display the selected estimate name in the central navigation header when the ticksheet route is active', () => {
        secondaryNavigationPage.clickTicksheetLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Test 4 - Should display the selected estimate name in the central navigation header when the takeoff route is active', () => {
        secondaryNavigationPage.clickTakeoffLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
    });

    it('Test 5 - Should NOT display the selected estimate name in the central navigation header when the estimates route is active', () => {
        drawingsPage.clickBackToEstimatesButton();
        expect(estimatesPage.isSelectedEstimateNameDisplayed()).toBeFalsy();
    });    
});