import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime } from '../utils/upload-helper.util';
import { getCurrentDate } from '../../common/utils/date-time-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { navigateToEstimatesPage } from '../../estimates/utils/navigation-helper.util';

describe('Upload multi page file tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = 'Upload Multi Page File';

    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        drawingsPage.uploadFilesOneByOne('4PagePDF.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that correct number of rows are displayed in the list', () => {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
    });

    it('ensure that auto created drawing names are correct', ()=> {
        drawingsPage.getAllDrawingNames().then((drawingNames : string[])=>{
            expect(drawingNames[0]).toMatch('4PagePDF_1');
            expect(drawingNames[1]).toMatch('4PagePDF_2');
            expect(drawingNames[2]).toMatch('4PagePDF_3');
            expect(drawingNames[3]).toMatch('4PagePDF_4'); 
        })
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

    it('ensure that all drawings can be previewed', ()=> {
        drawingsPage.getAllPreviewImageTitles().then((previewImageTitles : string[])=>{
            expect(previewImageTitles[0]).toMatch('4PagePDF_1');
            expect(previewImageTitles[1]).toMatch('4PagePDF_2');
            expect(previewImageTitles[2]).toMatch('4PagePDF_3');
            expect(previewImageTitles[3]).toMatch('4PagePDF_4');
        })
    })

    it('ensure that uploaded files are saved in estimate', ()=> {
        navigateToEstimatesPage(); 
        estimatesPage.clickOnEstimate('Upload Multi Page File');
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(4);
        drawingsPage.getAllDrawingNames().then((drawingNames : string[])=>{
            expect(drawingNames[0]).toMatch('4PagePDF_1');
            expect(drawingNames[1]).toMatch('4PagePDF_2');
            expect(drawingNames[2]).toMatch('4PagePDF_3');
            expect(drawingNames[3]).toMatch('4PagePDF_4'); 
        })               
    });
})