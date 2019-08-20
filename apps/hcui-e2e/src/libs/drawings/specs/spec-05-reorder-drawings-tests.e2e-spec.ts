import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { browser } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';

describe('Reorder drawings tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('ReorderDrawingsTests');

    beforeAll(async (done)=>{    
        await browser.waitForAngularEnabled(false);    
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E3.1 - Trimble WCO.pdf');
        await drawingsPage.uploadSingleFile('E3.05 Roof Level Lighting Plan.pdf');
        done();
    });

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that drawings can be reordered using drag and drop', async ()=> {
        await drawingsPage.dragAndDropFromTo(1,3);

        expect(drawingsPage.getAllDrawingNames()).toEqual([
            'E1.1 - Trimble WCO',
            'E3.1 - Trimble WCO',
            'E3.05 Roof Level Lighting Plan',
            'E2.1 - Trimble WCO'
        ]);
    }) 

    it('Test 2 - ensure that drawing order has been saved in the estimate', async ()=> {    
        await drawingsPage.clickBackToEstimatesLink(); 
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));       
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.menuButton.click();
        await takeoffPage.drawingsDropDownLink.click();

        expect(drawingsPage.getAllDrawingNames()).toEqual([
            'E1.1 - Trimble WCO',
            'E3.1 - Trimble WCO',
            'E3.05 Roof Level Lighting Plan',
            'E2.1 - Trimble WCO'
        ]);
    });

    it('Test 3 - ensure that filtered drawings can be reordered', async ()=> {   
        await drawingsPage.enterTextInSearchBox('.1');
        await drawingsPage.dragAndDropFromTo(0,2);

        expect(drawingsPage.getAllDrawingNames()).toEqual([
            'E3.1 - Trimble WCO',
            'E2.1 - Trimble WCO',
            'E1.1 - Trimble WCO'
        ]);
    });

    it('Test 4 - ensure that ordering of the filtered drawings is retained after filter is cleared', async ()=> {  
        await drawingsPage.clearSearchDrawingFilterInputBox();
        
        expect(drawingsPage.getAllDrawingNames()).toEqual([
            'E3.1 - Trimble WCO',
            'E3.05 Roof Level Lighting Plan',
            'E2.1 - Trimble WCO',
            'E1.1 - Trimble WCO',
        ]);
    });
})