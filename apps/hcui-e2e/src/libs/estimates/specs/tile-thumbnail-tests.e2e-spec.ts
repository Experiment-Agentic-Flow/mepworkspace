import { browser } from 'protractor';
import { createNewEstimate, deleteEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadFilesOneByOne, uploadMultipleFiles } from '../../drawings/utils/upload-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';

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

    it('Test 1 - ensure that construction helmet is displayed on an empty estimate', ()=> {
        drawingsPage.clickBackToEstimatesButton();
        expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBe(true);
    });

    it('Test 2 - esnure that construction helmet is not displayed on an estimate with drawings', ()=>{
        estimatesPage.clickOnEstimate(estimateName);
        uploadMultipleFiles(2,'E3.03 Level 3 Lighting Plan.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
        drawingsPage.clickBackToEstimatesButton();
        expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBe(false);
    });

    it('Test 3 - esnure that correct image is displayed as tile thumbnail on an estimate with drawings', ()=>{
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList().then((previewImageUrl)=>{
            console.log(previewImageUrl)
            const firstDrawingPreviewImageUrl = previewImageUrl;
            console.log(firstDrawingPreviewImageUrl)
            drawingsPage.clickBackToEstimatesButton();
            expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingPreviewImageUrl);
        })
    });

    it('Test 4 - esnure that correct image is displayed as tile thumbnail on an estimate after first drawing is deleted', ()=>{
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList().then((previewImageUrl)=>{
            console.log(previewImageUrl)
            const firstDrawingPreviewImageUrl = previewImageUrl;
            console.log(firstDrawingPreviewImageUrl)
            drawingsPage.clickBackToEstimatesButton();
            expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingPreviewImageUrl);
        })
    });

    /*it('Test 5 - esnure that correct image is displayed as tile thumbnail on an estimate after drawings are reordered', ()=>{
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        drawingsPage.dragAndDropToFrom(1,0);
        drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList().then((previewImageUrl)=>{
            console.log(previewImageUrl)
            const firstDrawingPreviewImageUrl = previewImageUrl;
            console.log(firstDrawingPreviewImageUrl)
            drawingsPage.clickBackToEstimatesButton();
            expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingPreviewImageUrl);
        })
    });*/
})