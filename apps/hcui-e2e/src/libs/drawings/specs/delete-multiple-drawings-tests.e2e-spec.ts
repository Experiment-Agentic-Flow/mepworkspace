import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { deleteAndVerifyMultipleDrawingsOneByOne } from '../utils/delete-drawings.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadMultipleFiles } from '../utils/upload-helper.util';
import { navigateToEstimatesPageFromDrawingPage } from '../utils/navigation-from-drawings-page-helper.util';

const dateFormat = require('dateformat');

describe('Delete multiple drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = 'Delete Multiple Drawings'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    
    beforeAll(() => {
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        uploadMultipleFiles(3, 'E3.04 Level 4 Lighting Plan.pdf', 'E4.05 Roof Level Power Plan.pdf','4PagePDF.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that multiple drawings can be deleted one by one', () => {
        deleteAndVerifyMultipleDrawingsOneByOne();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    })

    it('ensure that changes are saved in estimate after multiple drawings are deleted one by one', () => {
        navigateToEstimatesPageFromDrawingPage();        
        estimatesPage.clickOnEstimate(estimateName);
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(0);
    })
})