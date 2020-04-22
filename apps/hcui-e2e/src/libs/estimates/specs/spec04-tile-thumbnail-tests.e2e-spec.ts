import { createNewEstimates, deleteAllEstimates, deleteEstimate, createNewEstimate } from '../utils/create-view-delete-estimates-helper.util'
import { login } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../pages/estimates.page';
import { DrawingsPage } from '../../drawings/pages/drawings.page';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { browser } from 'protractor';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../pages/create-estimate-pop-up.page';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';

describe('Spec04 - TileThumbnailTests:', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const takeoffPage = new TakeoffPage();
    const estimateSetupPage = new EstimateSetupPage();
    const estimateName = generateUniqueName('TileThumbnailTests');
    
    beforeAll(async (done)=>{
        await login();
        await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that construction helmet is displayed on an empty estimate', async()=> {
        await drawingsPage.clickBackToEstimatesLink(estimateName);
        
        expect(await estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBe(true);
    });

    it('Test02 ensure that construction helmet is not displayed on an estimate with drawings', async () => {
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickEstimateSetupLink();
        await estimateSetupPage.clickDrawingsLink();
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        await drawingsPage.clickBackToEstimatesLink(estimateName);

        expect(await estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBe(false);
    });

    it('Test03 ensure that correct image is displayed as tile thumbnail on an estimate with drawings', async ()=>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickEstimateSetupLink();
        await estimateSetupPage.clickDrawingsLink();
        const firstDrawingThumbnailUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList()
        await drawingsPage.clickBackToEstimatesLink(estimateName);

        expect(await estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingThumbnailUrl);
    });

    it('Test04 ensure that correct image is displayed as tile thumbnail on an estimate after drawings are reordered', async () =>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickEstimateSetupLink();
        await estimateSetupPage.clickDrawingsLink();
        await drawingsPage.dragAndDropFromTo(1,0);
        const firstDrawingThumbnailUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList()
        await drawingsPage.clickBackToEstimatesLink(estimateName);

        expect(await estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingThumbnailUrl);
    });

    it('Test05 ensure that correct image is displayed as tile thumbnail on an estimate after first drawing is deleted', async () => {
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickEstimateSetupLink();
        await estimateSetupPage.clickDrawingsLink();
        await drawingsPage.deleteDrawing(0);
        const firstDrawingThumbnailUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList()
        await drawingsPage.clickBackToEstimatesLink(estimateName);

        expect(estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingThumbnailUrl);
    });

    it('Test06 ensure that construction helmet is displayed on an estimate when all drawings are deleted', async () =>{
        await estimatesPage.clickOnEstimate(estimateName);        
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickEstimateSetupLink();
        await estimateSetupPage.clickDrawingsLink();
        await drawingsPage.deleteAllDrawings();
        await drawingsPage.clickBackToEstimatesLink(estimateName);
        
        expect(await estimatesPage.isConstructionHelmetDisplayed(estimateName)).toBeTruthy();
    })
})