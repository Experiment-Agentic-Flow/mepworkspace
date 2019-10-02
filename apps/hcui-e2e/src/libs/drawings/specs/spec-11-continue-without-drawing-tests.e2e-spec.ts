import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { browserWaitUntilElementIsClickable, browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';

describe('Continue without drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Continue without drawings');
    const drawingName = 'E1.1 - Trimble WCO';
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

    beforeAll(async () => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that "continue without drawings" link is displayed for a new estimate', async () => {
        expect(drawingsPage.continueWithoutDrawingsLink.isDisplayed()).toBeTruthy();
    });

    it('Test 2 - ensure that link text is correct', async () => {
        expect(drawingsPage.continueWithoutDrawingsLink.getText()).toEqual('Continue without drawings');
    });

    it('Test 3 - ensure that when "continue without drawings" link is clicked, it displays Systems page', async () => {
        await drawingsPage.continueWithoutDrawingsLink.click();
        expect(browserWaitUntilUrlIs(browser.baseUrl +'/picklist', 75000)).toBeTruthy();
    });

    it('Test 4 - ensure that "continue without drawings" link is not displayed when a drawing is uploaded', async () => {
        await secondaryNavigationPage.clickDrawingsLink();
        await drawingsPage.uploadSingleFile(drawingName);
        
        expect(drawingsPage.continueWithoutDrawingsLink.isPresent()).toBeFalsy();
    });

    it('Test 5 - ensure that "continue without drawings" link is displayed when all the drawings are deleted', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        await browser.refresh();
        expect(browserWaitUntilElementIsClickable(drawingsPage.continueWithoutDrawingsLink, 120000)).toBeTruthy();
    });

})