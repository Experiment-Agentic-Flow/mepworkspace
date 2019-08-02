import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates,deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

describe('Drawing conversion - Edit drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('DrawingConversionEditDrawing');

    beforeAll(async(done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        done();
    });

    afterAll(() => {
    });

    it('Test 1 - ensure that drawing continues to be in edit mode after drawing conversion is complete and drawing list is refreshed', async () => {
        browser.waitForAngularEnabled(false);
        
        await drawingsPage.uploadSingleFile('E4.04 Level4 Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);

        await drawingsPage.clickEditDrawingButton(1);
        await drawingsPage.clearDrawingNameInEditDrawingBox(1);
        await drawingsPage.enterNewDrawingName(1,'A TEST');

        await browser.wait(ExpectedConditions.elementToBeClickable(drawingsPage.getDrawingThumbnailElement(0)), 15000);
        
        expect(await drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBeTruthy();
    });

    it('Test 2 - ensure that edited drawing name is saved', async () => {
        await browser.waitForAngularEnabled(true);
        expect(drawingsPage.getTextFromEditDrawingNameBox(0)).toEqual('A TEST');
    });

    it('Test 3 - ensure that drawing name can be edited further', () => {
        drawingsPage.enterNewDrawingName(0,'12345');
        expect(drawingsPage.getTextFromEditDrawingNameBox(0)).toEqual('A TEST12345');
    });
 });