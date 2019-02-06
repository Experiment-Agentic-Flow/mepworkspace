import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { uploadMultipleFiles, uploadFilesOneByOne } from '../utils/upload-helper.util';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { protractor, browser } from 'protractor';


const dateFormat = require('dateformat');

describe('ReorderDrawingsTests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = 'ReorderDrawingsTests'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(()=>{        
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadFilesOneByOne('E3.01 Level 1 Lighting Plan.pdf','E3.1 - Trimble WCO.pdf','E3.02 Level 2 Lighting Plan.pdf','E3.03 Level 3 Lighting Plan.pdf');
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that drawings can be reordered using reorder drawing icon', ()=> {
        drawingsPage.dragAndDropFromTo(1,3);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.01 Level 1 Lighting Plan Page 1','E3.02 Level 2 Lighting Plan Page 1','E3.03 Level 3 Lighting Plan Page 1','E3.1 - Trimble WCO Page 1'])
    }) 

    it('Test 2 - ensure that reordered drawings are saved in estimate', ()=> {    
        drawingsPage.clickBackToEstimatesButton();        
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.01 Level 1 Lighting Plan Page 1','E3.02 Level 2 Lighting Plan Page 1','E3.03 Level 3 Lighting Plan Page 1','E3.1 - Trimble WCO Page 1']);
    });

    it('Test 3 - ensure that filtered drawings can be reordered', ()=> {    
        drawingsPage.enterTextInSearchBox('E3.0');
        drawingsPage.dragAndDropFromTo(2,0);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.03 Level 3 Lighting Plan Page 1','E3.01 Level 1 Lighting Plan Page 1','E3.02 Level 2 Lighting Plan Page 1'])
    });

    it('Test 4 - ensure that ordering of the filtered drawings is retained after filter is cleared', ()=> {  
        drawingsPage.enterTextInSearchBox(protractor.Key.BACK_SPACE, true);
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.03 Level 3 Lighting Plan Page 1','E3.01 Level 1 Lighting Plan Page 1','E3.02 Level 2 Lighting Plan Page 1','E3.1 - Trimble WCO Page 1'])
    });
})