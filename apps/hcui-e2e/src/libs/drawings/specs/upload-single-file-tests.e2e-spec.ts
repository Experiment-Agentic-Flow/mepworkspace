import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime } from '../utils/upload-helper.util';
import { getCurrentDate } from '../../common/utils/date-time-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import path = require('path');
import { browserWaitUntilInvisibilityOf } from '../../common/utils/browser-wait-helper.util';
const dateFormat = require('dateformat');

describe('Upload single file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = 'Upload Single File'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const pathToDrawings = '../../../../test-data/pdf-drawings/';
    const drawingName = 'E4.05 Roof Level Power Plan';
    const drawingFilePath = path.resolve(__dirname, pathToDrawings + drawingName + '.pdf');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    });

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Should display a placeholder drawing in the list while the conversion is in progress, with the correct name', (done) => {

        // The placeholder drawing is added to the drawings list immediately after the upload has completed. At that point the conversion process
        // also starts resulting in many http requests polling for updates. If we wait for those requests to finish (protractors default behaviour) before 
        // checking for the placeholder the test will fail as the placeholder will correctly, have been removed.
        // We can use the following flag to specify that we do not want protractor to wait for http requests to complete before continuing with it's evaluations.
        // We can only re-enable the flag after assertion completes.
        browser.waitForAngularEnabled(false);

        drawingsPage.uploadSingleFile(drawingFilePath);
        browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0)), 10000).then(
            () => {
                expect(drawingsPage.getDrawingName(0)).toMatch(drawingName);
                browser.waitForAngularEnabled(true);
                done();
            },
            () => {
                expect(false).toEqual(true, 'drawing placeholder not found');
                browser.waitForAngularEnabled(true);
                done();
            });
    });

    it('Should no longer display the placeholder drawing in the list after the conversion has completed', (done) => {
        
        const isPresentPromise = ExpectedConditions.presenceOf(drawingsPage.getDrawingConvertingIndicatorElement(0))();
        isPresentPromise.then((isLoadingIndicatorPresent) => {
            expect(isLoadingIndicatorPresent).toBeFalsy();
            done();
        });
    });

    it('ensure that correct number of rows are displayed', () => {
        browser.waitForAngularEnabled(true);
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(1);
    });

    it('ensure that uploaded file appears in the data list and that the details are correct', () => {
        expect(drawingsPage.getDrawingName(0)).toMatch('E4.05 Roof Level Power Plan');
        expect(drawingsPage.getDrawingUploadDate(0)).toEqual(getCurrentDate());
        expect(verifyUploadTime(0)).toBeTruthy();
        expect(drawingsPage.getDrawingScale(0)).toMatch('Not set');
    });
});