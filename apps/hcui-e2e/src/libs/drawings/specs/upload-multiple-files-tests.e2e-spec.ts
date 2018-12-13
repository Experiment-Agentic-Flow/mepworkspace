import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util'
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { navigateToEstimatesPage } from '../../estimates/utils/navigation-helper.util';

describe('Upload multiple files tests', ()=>{
    const drawingsPage = new DrawingsPage();
    const estimatesPage = new EstimatesPage();
    const estimateName = 'Upload Multiple Files';

    beforeAll(()=>{        
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName);
        drawingsPage.uploadMultipleFiles(2,'E3.03 Level 3 Lighting Plan.pdf', 'E3.04 Level 4 Lighting Plan.pdf');
    })

    afterAll(() => {
        deleteEstimates(estimateName);
    });

    it('ensure that correct number of rows are displayed and enusre that drawing names are correct', ()=> {
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.04 Level 4 Lighting Plan');        
    }) 

    it('ensure that uploaded files are saved in estimate', ()=> {    
        navigateToEstimatesPage();        
        estimatesPage.clickOnEstimate('Upload Multiple Files');
        expect(drawingsPage.getNumberOfDrawingsInTheList()).toBe(2);
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.03 Level 3 Lighting Plan');
        expect(drawingsPage.getAllDrawingNames()).toContain('E3.04 Level 4 Lighting Plan');
    });

})