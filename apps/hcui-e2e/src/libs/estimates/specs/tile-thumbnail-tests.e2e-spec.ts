import { browser } from 'protractor';
import { createNewEstimate, deleteEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne, uploadMultipleFiles } from '../../drawings/utils/upload-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';

const dateFormat = require('dateformat');

describe('TileThumbnailTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = 'TileThumbNailTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    
    beforeAll(()=>{
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('Test 1 - no tile thumbnail is displayed on an empty estimate', ()=> {
        drawingsPage.clickBackToEstimatesButton();
        expect(estimatesPage.isTileThumbnailDisplayed()).toBe(false);
    });

    it('Test 2 - esnure that tile thumbnail is displayed on an estimate with drawings', ()=>{
        uploadMultipleFiles(2,'E3.03 Level 3 Lighting Plan.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
        drawingsPage.clickBackToEstimatesButton();
        expect(estimatesPage.isTileThumbnailDisplayed()).toBe(true);
    });

    it('Test 3 - esnure that tile thumbnail is displayed on an estimate with multi-page file drawings', ()=>{
        estimatesPage.clickOnEstimate(estimateName);
        uploadFilesOneByOne('4PagePDF.pdf');
        drawingsPage.clickBackToEstimatesButton();
        expect(estimatesPage.isTileThumbnailDisplayed()).toBe(true);
    });
})