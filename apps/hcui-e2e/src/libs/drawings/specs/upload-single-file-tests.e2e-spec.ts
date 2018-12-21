import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime } from '../utils/upload-helper.util';
import { getCurrentDate } from '../../common/utils/date-time-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { browser, ExpectedConditions } from 'protractor';
import path = require('path');

describe('Upload single file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = 'Upload Single File';
    const pathToDrawings = '../../../../test-data/pdf-drawings/';
    const drawingName = 'E4.05 Roof Level Power Plan';
    const drawingFilePath = path.resolve(__dirname, pathToDrawings + drawingName + '.pdf');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        //drawingsPage.uploadFilesOneByOne('E4.05 Roof Level Power Plan.pdf'); 
    });

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Should display a placeholder drawing in the list while the conversion is in progress, with the correct name', (done) => {

        // The placeholder drawing is added to the drawings list immediately after the upload has completed. At that point the conversion process
        // also starts resulting in many http requests polling for updates. If we wait for those requests to finish (protractors default behaviour) before 
        // checking for the placeholder the test will fail as the placeholder will correctly, have been removed.
        // We can use the following flag to specify that we do not want protractor to wait for http requests to complete before continuing with it's evaluations.
        // We cannot re-enable the flag until assertion completes.
        browser.waitForAngularEnabled(false);

        drawingsPage.uploadSingleFile(drawingFilePath);
        browser.wait(ExpectedConditions.presenceOf(drawingsPage.getDrawingLoadingIndicator(0)), 10000).then(
            () => {
                expect(drawingsPage.getDrawingNameText(0)).toMatch(drawingName);
                browser.waitForAngularEnabled(true);
                done();
            },
            () => {
                expect(false).toEqual(true, 'drawing placeholder not found');
                browser.waitForAngularEnabled(true);
                done();
            });
    });

    it('Should no longer display the placeholder drawing in the list after the conversion has completed ', (done) => {
        const isPresentPromise = ExpectedConditions.presenceOf(drawingsPage.getDrawingLoadingIndicator(0))();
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
        expect(drawingsPage.getDrawingNameText(0)).toMatch('E4.05 Roof Level Power Plan');
        verifyUploadTime(0).then((result) => {
            expect(result).toBe(true);
        });
        expect(drawingsPage.getDrawingUploadDate(0)).toEqual(getCurrentDate());
        expect(drawingsPage.getDrawingScaleText(0)).toMatch('Not set');
    });
});