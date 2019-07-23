import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { deleteDrawing } from '../utils/delete-drawings.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadMultipleFiles, uploadSingleFile, uploadFilesOneByOne } from '../utils/upload-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';

const dateFormat = require('dateformat');

describe('Delete multiple drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();

    const estimateName = generateUniqueName('Delete Multiple Drawings');
    
    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName);
        uploadMultipleFiles(3, 'E3.04 Level 4 Lighting Plan.pdf', 'E4.05 Roof Level Power Plan.pdf','4PagePDF.pdf');
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('Test 1 - ensure that multiple drawings can be deleted one by one', () => {
        browser.sleep(5000);
        drawingsPage.getNumberOfDrawingsInTheList().then((numbeOfDrawings) => {
            const numberOfRows = numbeOfDrawings - 1;
            for (let i = numberOfRows; i >= 0; i--) {
                deleteDrawing(i);
                expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(i);
            }
        })
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    })

    it('Test 2 - ensure that changes are saved in estimate after multiple drawings are deleted one by one', () => {
        drawingsPage.clickBackToEstimatesButton();      
        estimatesPage.clickOnEstimate(estimateName);
        takeoffPage.clickMenuButton();
        takeoffPage.clickDrawingsLink();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    })
})