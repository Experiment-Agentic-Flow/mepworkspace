import { createNewEstimates, deleteAllEstimates } from "../../../common_e2e_files/utils/create-view-delete-estimates-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common_e2e_files/utils/login-helper.util";
import { navigateToDrawingsPageFromTakeoffPage } from "../../../common_e2e_files/utils/navigation-from-takeoff-page-helper.util";
import { SecondaryNavigationPage } from "../../../common_e2e_files/pages/ui-common/secondary-navigation.page";
import { EstimatesPage } from "../../../common_e2e_files/pages/estimates/estimates.page";
import { HoneycombIndexPage } from "../../../common_e2e_files/pages/ui-common/honeycomb-index.page";
import { DrawingsPage } from "../../../common_e2e_files/pages/drawings/drawings.page";
import { generateUniqueName } from "../../../common_e2e_files/utils/name-helper.util";

describe('Navigation header displays selected estimate name tests', () => {
    const estimateName = generateUniqueName('Nav Header Estimate');
    const estimatesPage= new EstimatesPage();
    const indexPage = new HoneycombIndexPage();
    const drawingsPage = new DrawingsPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - Should display the selected estimate name in the central navigation header when the systems/picklist route is active', () => {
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