import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates,deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { uploadSingleFile, uploadFilesOneByOne } from '../utils/upload-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';

describe('Drawing conversion - Edit drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('DrawingConversionEditDrawing');

    beforeAll(async(done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E1.1 - Trimble WCO.pdf');
        done();
    });

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that drawing continues to be in edit mode after drawing conversion is complete and drawing list is refreshed', async(done) => {
        browser.waitForAngularEnabled(false);
        
        uploadSingleFile('E4.04 Level4 Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);

        drawingsPage.clickEditDrawingButton(1);
        drawingsPage.clearDrawingNameInEditDrawingBox(1);
        drawingsPage.enterNewDrawingName(1,'A TEST');

        await browser.wait(ExpectedConditions.elementToBeClickable(drawingsPage.getDrawingThumbnailElement(0)), 15000);
        
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBeTruthy();
        done();
    });

    it('Test 2 - ensure that edited drawing name is saved', () => {
        browser.waitForAngularEnabled(true);
        expect(drawingsPage.getTextFromEditDrawingNameBox(0)).toEqual('A TEST');
    });

    it('Test 3 - ensure that drawing name can be edited further', () => {
        drawingsPage.enterNewDrawingName(0,'12345');
        expect(drawingsPage.getTextFromEditDrawingNameBox(0)).toEqual('A TEST12345');
    });
 });