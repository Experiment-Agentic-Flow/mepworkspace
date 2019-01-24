import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime, uploadFilesOneByOne } from '../utils/upload-helper.util';
import { getCurrentDate } from '../../common/utils/date-time-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { browser } from 'protractor';
import { PreviewImagePopUpPage } from '../pages/preview-image-pop-up.page';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { navigateToEstimatesPageFromDrawingPage } from '../utils/navigation-from-drawings-page-helper.util';
const dateFormat = require('dateformat');

describe('Upload multi page file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const previewImagePopUpPage = new PreviewImagePopUpPage();
    const estimateName = 'Upload Multi Page File'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        uploadFilesOneByOne('4PagePDF.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
        browser.executeScript('window.scrollTo(0,0);');
    });

    it('ensure that correct number of rows are displayed in the list', () => {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
    });

    it('ensure that auto created drawing names are correct', ()=> {
        expect(drawingsPage.getAllDrawingNames()).toEqual(['4PagePDF_1','4PagePDF_2','4PagePDF_3','4PagePDF_4']);
    })
    
    it('ensure that all drawings can be previewed', ()=> {
        expect(previewImagePopUpPage.getAllPreviewImageTitles()).toEqual(['4PagePDF_1','4PagePDF_2','4PagePDF_3','4PagePDF_4']);
    })

    it('ensure that scale and uploaded date and time are correct', () => {
        drawingsPage.getNumberOfDrawingsInTheList().then((noOfPages) => {
            for (let i = 0; i < noOfPages; i++) {
                verifyUploadTime(i).then((result) => {
                    expect(result).toBe(true);
                })
                expect(drawingsPage.getDrawingUploadDate(i)).toEqual(getCurrentDate());        
                expect(drawingsPage.getDrawingScale(i)).toMatch("Not set");
            }
        })
    })

    it('ensure that uploaded files are saved in estimate', ()=> {
        navigateToEstimatesPageFromDrawingPage();
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['4PagePDF_1','4PagePDF_2','4PagePDF_3','4PagePDF_4']);
    })
})