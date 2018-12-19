import { browser, by } from "protractor";
import { createNewEstimate, deleteEstimates } from "../../libs/estimates/utils/create-view-delete-estimates-helper.util";
import { HoneycombIndexPage } from "../../libs/authenticate/pages/honeycomb-index.page";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../libs/authenticate/utils/login-helper.util";

describe('Navigation header displays selected estimate name tests', () => {
    const estimateName = 'Nav Header Estimate';
    const indexPage = new HoneycombIndexPage();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the drawings route is active', () => {
        indexPage.clickDrawingsLink();
        
        const selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]')).getText();
        expect(selectedEstimateName).toEqual(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the systems/materials route is active', () => {
        indexPage.clickSystemsLink();
        
        const selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]')).getText();
        expect(selectedEstimateName).toEqual(estimateName);
    });

    it('Should display the selected estimate name in the central navigation header when the ticksheet route is active', () => {
        indexPage.clickTicksheetLink();

        const selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]')).getText();
        expect(selectedEstimateName).toEqual(estimateName);
    });

    it('Should NOT display the selected estimate name in the central navigation header when the estimates route is active', (done) => {
        indexPage.clickEstimateLink();
        
        browser.element.all(by.css('[data-test="selected-estimate-name"]')).then((elements) => {
            expect(elements.length).toEqual(0);
            done();
        });
    });

    it('Should display the selected estimate name in the central navigation header when the takeoff route is active', () => {
        indexPage.clickTakeoffLink();
        
        const selectedEstimateName = browser.element(by.css('[data-test="selected-estimate-name"]')).getText();
        expect(selectedEstimateName).toEqual(estimateName);
    });
});