import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { verifyUploadTime } from '../utils/upload-helper.util';
import { getCurrentDate } from '../../common/utils/date-time-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';

describe('Upload multi page file tests', () => {
    const drawingsPage = new DrawingsPage();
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

    it('ensure that auto created drawing names are correct', () => {
        drawingsPage.getNumberOfDrawingsInTheList().then((noOfPages) => {
            for (let i = 0; i < noOfPages; i++) {
                const pageNumber = i + 1;
                expect(drawingsPage.getDrawingNameText(i)).toMatch('4PagePDF_' + pageNumber);
            }
        })
    })

    it('ensure that scale and uploaded date and time are correct', () => {
        drawingsPage.getNumberOfDrawingsInTheList().then((noOfPages) => {
            for (let i = 0; i < noOfPages; i++) {
                verifyUploadTime(i).then((result) => {
                    expect(result).toBe(true);
                })
                expect(drawingsPage.getDrawingUploadDate(i)).toEqual(getCurrentDate());
                expect(drawingsPage.getDrawingScaleText(i)).toMatch("Not set");
            }
        })
    })

    it('ensure that all drawings can be previewed', () => {
        drawingsPage.getNumberOfDrawingsInTheList().then((noOfPages) => {
            for (let i = 0; i < noOfPages; i++) {
                const pageNumber = i + 1;
                drawingsPage.clickPreviewImage(i);
                expect(drawingsPage.getPreviewImageTitle()).toMatch('4PagePDF_' + pageNumber);
                drawingsPage.closePreviewImage();
            }
        })
    })
})