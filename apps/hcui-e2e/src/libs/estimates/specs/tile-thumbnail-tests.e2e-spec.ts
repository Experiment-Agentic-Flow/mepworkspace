import { createNewEstimates, deleteAllEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadMultipleFiles, uploadSingleFile } from '../../drawings/utils/upload-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { deleteAllDrawings } from '../../drawings/utils/delete-drawings.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';

const dateFormat = require('dateformat');

describe('TileThumbnailTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('TileThumbnailTests');
    const drawingName = 'E4.05 Roof Level Power Plan';
    
    beforeAll(async (done)=>{
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        //deleteAllEstimates();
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
            const firstDrawingPreviewImageUrl = previewImageUrl;
            drawingsPage.clickBackToEstimatesButton();
            expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingPreviewImageUrl);
        })
    });

    it('Test 4 - esnure that correct image is displayed as tile thumbnail on an estimate after first drawing is deleted', ()=>{
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList().then((previewImageUrl)=>{
            const firstDrawingPreviewImageUrl = previewImageUrl;
            drawingsPage.clickBackToEstimatesButton();
            expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingPreviewImageUrl);
        })
    });

    it('Test 5 - esnure that correct image is displayed as tile thumbnail on an estimate after drawings are reordered', ()=>{
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        drawingsPage.dragAndDropFromTo(1,0);
        drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList().then((previewImageUrl)=>{
            const firstDrawingPreviewImageUrl = previewImageUrl;
            drawingsPage.clickBackToEstimatesButton();
            expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingPreviewImageUrl);
        })
    });

    it('Test 6 - ensure that construction helmet is displayed on an estimate when all drawings are deleted', ()=>{
        estimatesPage.clickOnEstimate(estimateName);        
        navigateToDrawingsPageFromTakeoffPage(); 
        deleteAllDrawings();
        drawingsPage.clickBackToEstimatesButton();
        expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBeTruthy();
    })
})