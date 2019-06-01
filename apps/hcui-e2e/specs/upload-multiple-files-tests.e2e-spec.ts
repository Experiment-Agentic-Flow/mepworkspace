import { DrawingsPage } from '../../../common_e2e_files/pages/drawings/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../../common_e2e_files/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common_e2e_files/utils/login-helper.util';
import { EstimatesPage } from '../../../common_e2e_files/pages/estimates/estimates.page';
import { uploadMultipleFiles, uploadFilesOneByOne } from '../../../common_e2e_files/utils/upload-helper.util';
import { navigateToDrawingsPageFromTakeoffPage } from '../../../common_e2e_files/utils/navigation-from-takeoff-page-helper.util';
import { generateUniqueName } from '../../../common_e2e_files/utils/name-helper.util';

const dateFormat = require('dateformat');

describe('Upload multiple files tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('Upload Multiple Files');

    beforeAll(()=>{        
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadMultipleFiles(2,'E3.03 Level 3 Lighting Plan.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
    })

    afterAll(() => {
        //deleteAllEstimates();
    });

    it('FAILING !! - Test 1 - ensure that correct number of rows are displayed and enusre that drawing names are correct', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.04 Level 4 Lighting Plan');        
    }) 

    it('FAILING !! - Test 2 - ensure that uploaded files are saved in estimate', ()=> {    
        drawingsPage.clickBackToEstimatesButton();        
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.04 Level 4 Lighting Plan');
    });

    it('FAILING !! - Test 3 - ensure that for duplicate filenames, Page 1 is suffixed', ()=> {    
        uploadFilesOneByOne('E3.04 Level 4 Lighting Plan.pdf');
        expect(drawingsPage.getAllDrawingNames()).toEqual(['E3.03 Level 3 Lighting Plan','E3.04 Level 4 Lighting Plan','E3.03 Level 3 Lighting Plan_1'])
    });

})