import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { uploadMultipleFiles, uploadFilesOneByOne } from '../utils/upload-helper.util';
import { navigateToDrawingsPageFromTakeoffPage } from '../../takeoff/utils/navigation-from-takeoff-page-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Upload multiple files tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = generateUniqueName('Upload Multiple Files1');

    beforeAll(async (done)=>{        
        await loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimates(estimateName);
        uploadMultipleFiles(2,'E3.03 Level 3 Lighting Plan.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that correct number of rows are displayed and enusre that drawing names are correct', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.04 Level 4 Lighting Plan');        
    }) 

    it('Test 2 - ensure that uploaded files are saved in estimate', ()=> {    
        drawingsPage.clickBackToEstimatesButton();        
        estimatesPage.clickOnEstimate(estimateName);
        navigateToDrawingsPageFromTakeoffPage();
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.04 Level 4 Lighting Plan');
    });

    it('Test 3 - ensure that for duplicate filenames, number is suffixed', ()=> {    
        uploadFilesOneByOne('E3.04 Level 4 Lighting Plan.pdf');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.04 Level 4 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.04 Level 4 Lighting Plan (1)');
    });

})