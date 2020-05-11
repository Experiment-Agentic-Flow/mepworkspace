import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { login } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { browser } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browserWaitUntilExpression, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';
import { EstimateSetupPage } from '../../estimate-setup/pages/estimate-setup.page';

describe('Spec04 - Reorder drawings tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const estimateSetupPage = new EstimateSetupPage();
    const estimateName = generateUniqueName('ReorderDrawingsTests');

    beforeAll(async (done)=>{    
        await login();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E3.05 Roof Level Lighting Plan.pdf');
        await browserWaitUntilElementIsClickable(drawingsPage.getDrawingThumbnailElement(2), 12000);
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that drawings can be reordered using drag and drop', async ()=> {
        await drawingsPage.dragAndDropFromTo(0,2);

        expect(await drawingsPage.getAllDrawingNames()).toEqual([
            'E2.1 - Trimble WCO',
            'E3.05 Roof Level Lighting Plan',
            'E1.1 - Trimble WCO'
        ]);
    }) 

    it('Test 2 - ensure that drawing order has been saved in the estimate', async ()=> {    
        await drawingsPage.clickBackToEstimatesLink(estimateName); 
        await estimatesPage.clickOnEstimate(estimateName);
        await browserWaitUntilElementIsClickable(takeoffPage.setScaleButton, 120000);
        await takeoffPage.navigateToDrawingsPage();
        await browser.sleep(5000);

        expect(await drawingsPage.getAllDrawingNames()).toEqual([
            'E2.1 - Trimble WCO',
            'E3.05 Roof Level Lighting Plan',
            'E1.1 - Trimble WCO'
        ]);
    });

    it('Test 3 - ensure that filtered drawings can be reordered', async ()=> {   
        await drawingsPage.enterTextInSearchBox('.1');
        await drawingsPage.dragAndDropFromTo(0,1);

        expect(await drawingsPage.getAllDrawingNames()).toEqual([
            'E1.1 - Trimble WCO',
            'E2.1 - Trimble WCO'
        ]);
    });

    it('Test 4 - ensure that ordering of the filtered drawings is retained after filter is cleared', async ()=> {  
        await drawingsPage.clearSearchBox();
        
        expect(await drawingsPage.getAllDrawingNames()).toEqual([
            'E3.05 Roof Level Lighting Plan',
            'E1.1 - Trimble WCO',
            'E2.1 - Trimble WCO',
        ]);
    });

    it('Test05 ensure that correct image is displayed as tile thumbnail on an estimate after drawings are reordered', async () =>{
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.clickMenuButton();
        await takeoffPage.clickEstimateSetupLink();
        await estimateSetupPage.clickDrawingsLink();
        await drawingsPage.dragAndDropFromTo(1,0);
        const firstDrawingThumbnailUrl = await drawingsPage.getFirstDrawingThumbnailUrlOnDrawingsList()
        await drawingsPage.clickBackToEstimatesLink(estimateName);

        expect(await estimatesPage.getImageUrlOnEstimateCard(estimateName)).toEqual(firstDrawingThumbnailUrl);
    });
})