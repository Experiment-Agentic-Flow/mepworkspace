import { createNewEstimates, deleteAllEstimates } from '../utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { deleteAllDrawings, deleteDrawing } from '../../drawings/utils/delete-drawings.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browser } from 'protractor';

describe('TileThumbnailTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('TileThumbnailTests');
    
    beforeAll(async (done)=>{
        await browser.waitForAngularEnabled(true);
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        done();
    })

    afterAll(() => {
    });

    it('Test 1 - ensure that construction helmet is displayed on an empty estimate', async()=> {
        await drawingsPage.clickBackToEstimatesButton();
        
        expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBe(true);
    });

    it('Test 2 - esnure that construction helmet is not displayed on an estimate with drawings', async () => {
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        //await drawingsPage.uploadMultipleFiles('E1.1 - Trimble WCO.pdf','E2.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        await drawingsPage.clickBackToEstimatesButton();
        
        expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBe(false);
    });

    it('Test 3 - esnure that correct image is displayed as tile thumbnail on an estimate with drawings', async ()=>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        const firstDrawingThumbnailUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList()
        await drawingsPage.clickBackToEstimatesButton();
        
        expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingThumbnailUrl);
    });

    it('Test 4 - esnure that correct image is displayed as tile thumbnail on an estimate after drawings are reordered', async () =>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        await drawingsPage.dragAndDropFromTo(1,0);
        const firstDrawingThumbnailUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList()
        await drawingsPage.clickBackToEstimatesButton();
        
        expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingThumbnailUrl);
    });

    it('Test 5 - esnure that correct image is displayed as tile thumbnail on an estimate after first drawing is deleted', async () => {
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        await deleteDrawing(0);
        const firstDrawingThumbnailUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList()
        await drawingsPage.clickBackToEstimatesButton();
        
        expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingThumbnailUrl);
    });

    it('Test 6 - ensure that construction helmet is displayed on an estimate when all drawings are deleted', async () =>{
        await estimatesPage.clickOnEstimate(estimateName);        
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickDrawingsLink();
        await deleteAllDrawings();
        await drawingsPage.clickBackToEstimatesButton();
        
        expect(estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBeTruthy();
    })
})