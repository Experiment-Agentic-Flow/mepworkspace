import { DrawingsPage } from '../pages/drawings.page';
import { logInIfUserIsNotAlreadyLoggedIn, navigateToEstimatesPage } from '../utils/navigation-helper.util';
import { createNewEstimate, deleteEstimates } from '../utils/create-view-delete-estimates-helper.util';

describe('Preview Image and', ()=>{
    const drawingsPage = new DrawingsPage(); 

    beforeAll(()=>{              
        logInIfUserIsNotAlreadyLoggedIn();
        createNewEstimate('Preview Image Tests');
        drawingsPage.uploadMultipleFiles('E1.1-rev1 - Trimble WCO.pdf','E4.05 Roof Level Power Plan.pdf');
    })

    afterAll(() => {
        navigateToEstimatesPage();        
        deleteEstimates('Preview Image Tests');
    });

    it('ensure that drawing is displayed when clicked on thumbnail', ()=> {
        drawingsPage.clickPreviewImage(1);
        expect(drawingsPage.getPreviewImageTitle()).toMatch('E4.05 Roof Level Power Plan');
        drawingsPage.closePreviewImage();
    });
})