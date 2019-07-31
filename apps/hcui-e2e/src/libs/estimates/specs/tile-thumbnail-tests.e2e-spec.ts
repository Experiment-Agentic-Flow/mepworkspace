import { createNewEstimates, deleteAllEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadMultipleFiles, uploadSingleFile, uploadFilesOneByOne, drawingsAbsolutePath } from '../../drawings/utils/upload-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { deleteAllDrawings } from '../../drawings/utils/delete-drawings.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';

const dateFormat = require('dateformat');

describe('TileThumbnailTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('TileThumbnailTests');
    const drawingName = 'E4.05 Roof Level Power Plan';
    
    beforeAll(async (done)=>{
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that construction helmet is displayed on an empty estimate', async ()=> {
        await drawingsPage.clickBackToEstimatesButton();
        await expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBe(true);
    });

    it('Test 2 - esnure that construction helmet is not displayed on an estimate with drawings', async ()=>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        const absolutePathToDrawing1= await drawingsAbsolutePath('E3.03 Level 3 Lighting Plan.pdf');
        await drawingsPage.uploadSelectedFilesInput.sendKeys(absolutePathToDrawing1);
        const absolutePathToDrawing2 = await drawingsAbsolutePath('E4.05 Roof Level Power Plan.pdf');
        await drawingsPage.uploadSelectedFilesInput.sendKeys(absolutePathToDrawing2);
        await drawingsPage.clickBackToEstimatesButton();
        await expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBe(false);
    });

    it('Test 3 - ensure that correct image is displayed as tile thumbnail on an estimate with drawings', async ()=>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        const previewImageUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList();
        await drawingsPage.clickBackToEstimatesButton();
        await expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(previewImageUrl);
    });

    it('Test 4 - esnure that correct image is displayed as tile thumbnail on an estimate after first drawing is deleted', async ()=>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        const previewImageUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList();
        await drawingsPage.clickBackToEstimatesButton();
        await expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(previewImageUrl);
    });

    it('Test 5 - esnure that correct image is displayed as tile thumbnail on an estimate after drawings are reordered', async ()=>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        await drawingsPage.dragAndDropFromTo(1,0);
        const previewImageUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList();
        await drawingsPage.clickBackToEstimatesButton();
        await expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(previewImageUrl);
    });

    it('Test 6 - ensure that construction helmet is displayed on an estimate when all drawings are deleted', async ()=>{
        await estimatesPage.clickOnEstimate(estimateName);        
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink(); 
        await deleteAllDrawings();
        await drawingsPage.clickBackToEstimatesButton();
        await expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBeTruthy();
    })
})