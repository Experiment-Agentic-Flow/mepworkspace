import { DrawingsPage } from '../pages/drawings.page';
import { deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { login } from '../../authenticate/utils/login-helper.util';
import { browser } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { DeleteDrawingPopUpPage } from '../pages/delete-drawing-pop-up.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';

describe('Spec11 -Continue without drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Continue without drawings');
    const drawingName = 'E1.1 - Trimble WCO';
    const deleteDrawingPopUpPage = new DeleteDrawingPopUpPage();
    const estimateSetupPage = new EstimateSetupPage();

    beforeAll(async () => {
        await login();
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
        expect(await browser.getCurrentUrl()).toEqual(browser.baseUrl +'/estimate-setup/scheduleitems');
    });

    it('Test04 ensure that "continue without drawings" link is not displayed when a drawing is uploaded', async () => {
        await estimateSetupPage.clickDrawingsLink();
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