import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime, uploadSingleFile } from '../../../common_e2e_files/utils/upload-helper.util';
import { getCurrentDate } from '../../../common_e2e_files/utils/date-time-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Upload single file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Upload Single File');
    const drawingName = 'E4.05 Roof Level Power Plan';

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
    });

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - Should display a placeholder drawing in the list while the conversion is in progress, with the correct name', async() => {
        browser.waitForAngularEnabled(false);

        uploadSingleFile(drawingName);

        await browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000);
  
        expect(drawingsPage.getDrawingName(0)).toMatch(drawingName);    

        browser.waitForAngularEnabled(true);
    });

    it('Test 2 - Should no longer display the placeholder drawing in the list after the conversion has completed', (done) => {        
        const isPresentPromise = ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0))();
        isPresentPromise.then((isLoadingIndicatorPresent) => {
            expect(isLoadingIndicatorPresent).toBeFalsy();
            done();
        });
    });

    it('Test 3 - ensure that correct number of rows are displayed', () => {
        browser.waitForAngularEnabled(true);
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
    });

    it('Test 4 - ensure that uploaded file appears in the data list and that the details are correct', () => {
        expect(drawingsPage.getDrawingName(0)).toMatch('E4.05 Roof Level Power Plan');
        expect(drawingsPage.getDrawingUploadDate(0)).toEqual(getCurrentDate());
        expect(verifyUploadTime(0)).toBeTruthy();
    });
});