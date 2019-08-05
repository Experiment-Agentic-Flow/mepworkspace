import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browserWaitUntilVisibilityOf, browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';
const dateFormat = require('dateformat');

describe('Upload single file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Upload Single File');
    const drawingName = 'E1.1 - Trimble WCO';

    beforeAll(async (done) => {
        await browser.waitForAngularEnabled(false);
        await loginIfUserIsNotAlreadyLoggedIn();
        await deleteAllEstimates();
        await createNewEstimates(estimateName);
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - Should display a placeholder drawing in the list while the conversion is in progress, with the correct name', async () => {
        drawingsPage.uploadSingleFile(drawingName);
        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);

        await expect(drawingsPage.getDrawingName(0)).toMatch(drawingName);
    });

    it('Test 2 - Should no longer display the placeholder drawing in the list after the conversion has completed', async () => {
        await browserWaitUntilExpression(async ()=> await drawingsPage.allUploadedDrawings.count() === 1);
        const isConversionPlaceHolderPresent = await browserWaitUntilVisibilityOf(drawingsPage.getDrawingConvertingIndicatorElement(0), 100);
        
        expect(isConversionPlaceHolderPresent).toBeFalsy();
    });

    it('Test 3 - ensure that uploaded file appears in the data list and that the details are correct', () => {
        expect(drawingsPage.getDrawingName(0)).toMatch('E1.1 - Trimble WCO');
        expect(drawingsPage.getDrawingUploadedText(0)).toContain(dateFormat(new Date(), "mmm d, yyyy"));
    });
});