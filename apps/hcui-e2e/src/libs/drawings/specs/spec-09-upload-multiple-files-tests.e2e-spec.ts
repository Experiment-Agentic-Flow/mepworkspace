import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';

describe('Upload multiple files tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('Upload Multiple Files1');

    beforeAll(async (done)=>{  
        await browser.waitForAngularEnabled(false);      
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf')
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test 1 - ensure that correct number of rows are displayed and ensure that drawing names are correct', async ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E1.1 - Trimble WCO');
        expect(drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');        
    }) 

    it('Test 2 - ensure that uploaded files are saved in estimate', async ()=> {    
        await drawingsPage.clickBackToEstimatesLink(); 
        await browserWaitUntilExpression(async () => (await estimatesPage.getDisplayedEstimateNames()).includes(estimateName));     
        await estimatesPage.clickOnEstimate(estimateName);
        await takeoffPage.menuButton.click();
        await takeoffPage.drawingsDropDownLink.click();
        await drawingsPage.hasPageLoaded() 
        
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E1.1 - Trimble WCO');
        expect(drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');
    });

    it('Test 3 - ensure that for duplicate filenames, number is suffixed', async ()=> {    
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        
        expect(drawingsPage.getAllDrawingNames()).toContain('E1.1 - Trimble WCO');
        expect(drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');
        expect(drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO (1)');
    });

})