import { createNewEstimate, deleteEstimates } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { navigateToDrawingsPageFromTakeoffPage } from "../../takeoff/utils/navigation-from-takeoff-page-helper.util";
import { SecondaryNavigationPage } from "../pages/secondary-navigation.page";
import { EstimatesPage } from "../../estimates/pages/estimates.page";
const dateFormat = require('dateformat');

describe('Navigation header displays selected estimate name tests', () => {
    const estimateName = 'Nav Header Estimate'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const estimatesPage= new EstimatesPage();
    const secondaryNavigationPage = new SecondaryNavigationPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the systems/materials route is active', () => {
        secondaryNavigationPage.clickSystemsLink();
        expect(secondaryNavigationPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the drawings route is active', () => {
        secondaryNavigationPage.clickDrawingsLink();
        expect(secondaryNavigationPage.getSelectedEstimateName()).toEqual(estimateName);
    });    

    it('Should display the selected estimate name in the central navigation header when the ticksheet route is active', () => {
        secondaryNavigationPage.clickTicksheetLink();
        expect(secondaryNavigationPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the takeoff route is active', () => {
        secondaryNavigationPage.clickTakeoffLink();
        expect(secondaryNavigationPage.getSelectedEstimateName()).toEqual(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
    });

    it('Should NOT display the selected estimate name in the central navigation header when the estimates route is active', () => {
        secondaryNavigationPage.clickEstimateLink();
        expect(estimatesPage.getAllSelectedEstimatesNumber()).toEqual(0);
    });    
});