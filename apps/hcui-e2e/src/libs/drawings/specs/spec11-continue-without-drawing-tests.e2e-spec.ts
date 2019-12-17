import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { SecondaryNavigationPage } from '../../common/pages/secondary-navigation.page';
import { browserWaitUntilElementIsClickable, browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec11 -Continue without drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Continue without drawings');
    const drawingName = 'E1.1 - Trimble WCO';
    const secondaryNavigationPage = new SecondaryNavigationPage();
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();

    beforeAll(async () => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that "continue without drawings" link is displayed for a new estimate', async () => {
        expect(await drawingsPage.isContinueWithoutDrawingsLinkDisplayed()).toBeTruthy();
    });

    it('Test02 ensure that link text is correct', async () => {
        expect(await drawingsPage.getContinueWithoutDrawingsLinkText()).toEqual('Continue without drawings');
    });

    it('Test03 ensure that when "continue without drawings" link is clicked, it displays Systems page', async () => {
        await drawingsPage.clickContinueWithoutDrawingLink();
        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl +'/systems');
    });

    it('Test04 ensure that "continue without drawings" link is not displayed when a drawing is uploaded', async () => {
        await secondaryNavigationPage.clickDrawingsLink();
        await drawingsPage.uploadSingleFile(drawingName);
        
        expect(await drawingsPage.isContinueWithoutDrawingsLinkDisplayed()).toBeFalsy();
    });

    it('Test05 ensure that "continue without drawings" link is displayed when all the drawings are deleted', async () => {
        await drawingsPage.clickDeleteDrawingButton(0);
        await deleteDrawingPopUpPage.hasPageLoaded();
        await deleteDrawingPopUpPage.clickDeleteDrawing();
        await browser.refresh();
        await browserWaitUntilVisibilityOf(drawingsPage.continueWithoutDrawingsLink, 120000);
        expect(await drawingsPage.isContinueWithoutDrawingsLinkDisplayed()).toBeTruthy();
    });

})