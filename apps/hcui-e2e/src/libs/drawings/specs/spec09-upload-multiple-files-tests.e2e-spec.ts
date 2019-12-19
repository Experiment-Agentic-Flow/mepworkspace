import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteEstimate, createNewEstimate } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { TakeoffPage } from '../../takeoff/pages/takeoff.page';
import { browser } from 'protractor';
import { browserWaitUntilExpression } from '../../common/utils/browser-wait-helper.util';
import { navigateToDrawingsPage } from '../../common/utils/navigation-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../../estimates/pages/create-estimate-pop-up.page';

describe('Spec09 - Upload multiple files tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const takeoffPage = new TakeoffPage();
    const estimateName = generateUniqueName('Upload Multiple Files1');

    beforeAll(async (done)=>{  
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimate(estimateName,EstimateLaborUnits.TrimbleLabor,EstimateMeasurementUnits.USCustomaryUnit);
        await drawingsPage.uploadSingleFile('E1.1 - Trimble WCO.pdf')
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        done();
    })

    afterAll(async(done) => {
        await deleteEstimate(estimateName);
        done();
    });

    it('Test01 ensure that correct number of rows are displayed and ensure that drawing names are correct', async ()=> {
        expect(await drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(await drawingsPage.getAllDrawingNames()).toContain('E1.1 - Trimble WCO');
        expect(await drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');        
    }) 

    it('Test02 ensure that uploaded files are saved in estimate', async ()=> {    
        await drawingsPage.clickBackToEstimatesLink(estimateName); 
        await estimatesPage.clickOnEstimate(estimateName);
        await navigateToDrawingsPage();
        
        expect(await drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(await drawingsPage.getAllDrawingNames()).toContain('E1.1 - Trimble WCO');
        expect(await drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');
    });

    it('Test03 ensure that for duplicate filenames, number is suffixed', async ()=> {    
        await drawingsPage.uploadSingleFile('E2.1 - Trimble WCO.pdf');
        
        expect(await drawingsPage.getAllDrawingNames()).toContain('E1.1 - Trimble WCO');
        expect(await drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO');
        expect(await drawingsPage.getAllDrawingNames()).toContain('E2.1 - Trimble WCO (1)');
    });

})