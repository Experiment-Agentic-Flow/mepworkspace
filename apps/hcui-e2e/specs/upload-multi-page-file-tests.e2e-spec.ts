import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime, uploadFilesOneByOne } from '../../../common_e2e_files/utils/upload-helper.util';
import { getCurrentDate } from '../../../common_e2e_files/utils/date-time-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { EstimatesPage } from '../../../common_e2e_files/pages/estimates/estimates.page';
import { browser } from 'protractor';
import { PreviewImagePopUpPage } from '../../../common_e2e_files/pages/drawings/preview-image-pop-up.page';
import { navigateToDrawingsPageFromTakeoffPage } from '../../../common_e2e_files/utils/navigation-from-takeoff-page-helper.util';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

describe('Upload multi page file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const previewImagePopUpPage = new PreviewImagePopUpPage();
    const estimateName = generateUniqueName('Upload Multi Page File');

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('4PagePDF.pdf');
    })

    afterAll(() => {
        //deleteAllEstimates();
        //browser.executeScript('window.scrollTo(0,0);');
    });

    it('Test 1 - ensure that correct number of rows are displayed in the list', () => {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
    });

    it('FAILING !! - Test 2 - ensure that auto created drawing names are correct', ()=> {
        expect(drawingsPage.getAllDrawingNames()).toEqual(['4PagePDF_1','4PagePDF_2','4PagePDF_3','4PagePDF_4']);
    })
    
    it('FAILING !! - Test 3 - ensure that all drawings can be previewed', ()=> {
        expect(previewImagePopUpPage.getAllPreviewImageTitles()).toEqual(['4PagePDF_1','4PagePDF_2','4PagePDF_3','4PagePDF_4']);
    })

    it('Test 4 - ensure that scale and uploaded date and time are correct', () => {
        drawingsPage.getNumberOfDrawingsInTheList().then((noOfPages) => {
            for (let i = 0; i < noOfPages; i++) {
                verifyUploadTime(i).then((result) => {
                    expect(result).toBe(true);
                })
                expect(drawingsPage.getDrawingUploadDate(i)).toEqual(getCurrentDate());        
            }
        })
    })

    it('FAILING !! - Test 5 - ensure that uploaded files are saved in estimate', ()=> {
        drawingsPage.clickBackToEstimatesButton();
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['4PagePDF_1','4PagePDF_2','4PagePDF_3','4PagePDF_4']);
    })
})