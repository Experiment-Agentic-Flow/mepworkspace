import { createNewEstimate, deleteEstimates } from "../../libs/estimates/utils/create-view-delete-estimates-helper.util";
import { HoneycombIndexPage } from "../pages/honeycomb-index.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../libs/authenticate/utils/login-helper.util";
import { navigateToDrawingsPageFromTakeoffPage } from "../../libs/takeoff/utils/navigation-from-takeoff-page-helper.util";
const dateFormat = require('dateformat');

describe('Navigation header displays selected estimate name tests', () => {
    const estimateName = 'Nav Header Estimate'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const indexPage = new HoneycombIndexPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the systems/materials route is active', () => {
        indexPage.clickSystemsLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the drawings route is active', () => {
        indexPage.clickDrawingsLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });    

    it('Should display the selected estimate name in the central navigation header when the ticksheet route is active', () => {
        indexPage.clickTicksheetLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the takeoff route is active', () => {
        indexPage.clickTakeoffLink();
        expect(indexPage.getSelectedEstimateName()).toEqual(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
    });

    it('Should NOT display the selected estimate name in the central navigation header when the estimates route is active', () => {
        indexPage.clickEstimateLink();
        expect(indexPage.getAllSelectedEstimatesNumber()).toEqual(0);
    });    
});