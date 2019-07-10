import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates,deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { uploadSingleFile, uploadFilesOneByOne } from '../../../common_e2e_files/utils/upload-helper.util';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Drawing conversion - Edit drawing tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('DrawingConversionEditDrawing');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E1.1 - Trimble WCO.pdf')
    });

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that drawing continues to be in edit mode after drawing conversion is complete and drawing list is refreshed', async() => {
        browser.waitForAngularEnabled(false);
        uploadSingleFile('E4.04 Level4 Power Plan');

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);

        drawingsPage.clickEditDrawingButton(1);
        drawingsPage.clearDrawingNameInEditDrawingBox(1);
        drawingsPage.enterNewDrawingName(1,'A TEST');

        await browser.wait(ExpectedConditions.elementToBeClickable(drawingsPage.getDrawingThumbnailElement(0)), 15000);
        
        expect(drawingsPage.isEditDrawingInputBoxDisplayed(0)).toBeTruthy();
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